import textwrap

from backend.database import get_pool
from .llm import plain, source_age
from .schemas import ParsedProduct


async def save_product(product: ParsedProduct) -> int:
    raw = product.description
    text = plain(raw)
    low, high = source_age(f"{product.title} {text}", product.min_age)
    # До первого успешного ответа LLM показываем короткий фрагмент.
    short = textwrap.shorten(text, width=180, placeholder="…") if text else None

    async with get_pool().acquire() as conn:
        async with conn.transaction():
            row = await conn.fetchrow("""
                INSERT INTO products AS p (
                    source, external_id, title, original_description, source_category,
                    source_age_min, source_age_max, price, affiliate_url,
                    description, age_min, age_max, age_origin, is_active
                )
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$6,$7,$11,TRUE)
                ON CONFLICT (source, external_id) DO UPDATE SET
                    title = EXCLUDED.title, price = EXCLUDED.price,
                    affiliate_url = EXCLUDED.affiliate_url, is_active = TRUE,
                    original_description = EXCLUDED.original_description,
                    source_category = EXCLUDED.source_category,
                    source_age_min = EXCLUDED.source_age_min,
                    source_age_max = EXCLUDED.source_age_max,
                    enriched_at = CASE WHEN
                        (p.title,p.original_description,p.source_category,
                         p.source_age_min,p.source_age_max)
                        IS NOT DISTINCT FROM
                        (EXCLUDED.title,EXCLUDED.original_description,EXCLUDED.source_category,
                         EXCLUDED.source_age_min,EXCLUDED.source_age_max)
                        THEN p.enriched_at ELSE NULL END
                RETURNING id, enriched_at
            """, product.source, product.external_id, product.title, raw,
                product.category, low, high, product.price, product.affiliate_url,
                short, "source" if low is not None or high is not None else "unknown")
            product_id = row["id"]

            # При обновлении только цены и фото не сбрасываем результат LLM.
            if row["enriched_at"] is None:
                await conn.execute("""
                    UPDATE products SET description=$2, age_min=source_age_min,
                        age_max=source_age_max, age_origin=CASE
                        WHEN source_age_min IS NULL AND source_age_max IS NULL
                        THEN 'unknown' ELSE 'source' END
                    WHERE id=$1
                """, product_id, short)
                category_id = await conn.fetchval(
                    "SELECT id FROM category WHERE name=$1", product.category
                )
                if category_id is None:
                    raise ValueError(f"Не найдена категория {product.category}")
                await conn.execute("DELETE FROM product_category WHERE product_id=$1", product_id)
                await conn.execute(
                    "INSERT INTO product_category(product_id,category_id) VALUES ($1,$2)",
                    product_id, category_id
                )
            await conn.execute("DELETE FROM product_photos WHERE product_id=$1", product_id)
            if product.image_urls:
                await conn.executemany(
                    "INSERT INTO product_photos(product_id,url) VALUES ($1,$2)",
                    [(product_id, url) for url in dict.fromkeys(product.image_urls)]
                )
            return product_id


async def deactivate_product(
    source: str,
    external_id: str
):
    pool = get_pool()

    await pool.execute(
        """
        UPDATE products
        SET is_active = FALSE
        WHERE source = $1
        AND external_id = $2
        """,
        source,
        external_id
    )

async def get_external_ids(source: str) -> list[str]:
    pool = get_pool()

    rows = await pool.fetch(
        """
        SELECT external_id
        FROM products
        WHERE source = $1
        AND external_id IS NOT NULL
        ORDER BY id
        """,
        source
    )

    return [row["external_id"] for row in rows]
