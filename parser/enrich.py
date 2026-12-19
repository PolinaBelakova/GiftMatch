"""Обработка уже загруженных товаров без повторных запросов в магазины."""
import argparse
import asyncio
import json

import httpx

from backend.database import connect_db, close_db, get_pool
from .llm import analyze, settings


async def store(row, result, origin, category_ids):
    async with get_pool().acquire() as conn:
        async with conn.transaction():
            # Не записываем устаревший ответ, если за время запроса карточка изменилась.
            updated = await conn.fetchval("""
                UPDATE products
                SET description=$2, age_min=$3, age_max=$4,
                    age_origin=$5, enriched_at=NOW()
                WHERE id=$1 AND xmin::text=$6 AND is_active
                RETURNING id
            """, row["id"], result.description, result.age_min, result.age_max,
                origin, row["version"])
            if updated is None:
                return False
            await conn.execute("DELETE FROM product_category WHERE product_id=$1", updated)
            await conn.executemany(
                "INSERT INTO product_category(product_id,category_id) VALUES ($1,$2)",
                [(updated, category_ids[name]) for name in result.categories]
            )
            return True


async def process(source, limit, save, force=False, after_id=0, saved_ids=None):
    pool = get_pool()
    categories = {r["name"]: r["id"] for r in await pool.fetch(
        "SELECT id, name FROM category ORDER BY id"
    )}
    if not categories:
        raise ValueError("Примените миграции с категориями")
    rows = await pool.fetch("""
        SELECT id, title, original_description, source_category, source_age_min,
               source_age_max, xmin::text AS version
        FROM products
        WHERE source=$1 AND is_active AND ($2::boolean OR enriched_at IS NULL)
              AND id > $3 AND ($5::integer[] IS NULL OR id = ANY($5))
        ORDER BY id LIMIT $4
    """, source, force, after_id, limit, saved_ids)
    if not rows:
        print("Нет подходящих товаров.")
        return
    failed = 0
    async with httpx.AsyncClient() as client:
        for row in rows:
            try:
                result, origin = await analyze(
                    client, row["title"], row["original_description"],
                    row["source_category"], row["source_age_min"], row["source_age_max"],
                    list(categories)
                )
                if save and not await store(row, result, origin, categories):
                    raise ValueError("Карточка изменилась, повторите обработку")
                print(json.dumps(dict(id=row["id"], title=row["title"], age_origin=origin,
                                      saved=save, **result.model_dump()), ensure_ascii=False))
            except (ValueError, httpx.HTTPError) as exc:
                failed += 1
                print(f'Пропущен товар {row["id"]}: {exc}')
                if isinstance(exc, httpx.HTTPStatusError) and exc.response.status_code in (400, 401, 403, 404, 429):
                    break
    if failed:
        raise SystemExit("Часть товаров не обработана. Их прежние данные сохранены.")


async def main():
    parser = argparse.ArgumentParser(description="Классификация и краткие описания GiftMatch")
    parser.add_argument("--source", choices=["greenelk", "ohana"], required=True)
    parser.add_argument("--limit", type=int, default=3)
    parser.add_argument("--after-id", type=int, default=0)
    parser.add_argument("--save", action="store_true")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    if args.limit < 1 or args.after_id < 0:
        parser.error("limit должен быть положительным, after-id — неотрицательным")
    settings()
    await connect_db()
    try:
        await process(args.source, args.limit, args.save, args.force, args.after_id)
    finally:
        await close_db()


if __name__ == "__main__":
    asyncio.run(main())
