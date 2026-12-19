import argparse
import asyncio
import logging


async def main():
    parser = argparse.ArgumentParser(
        description="GiftMatch product parser"
    )

    parser.add_argument(
        "mode",
        choices=["import", "refresh", "preview"],
        nargs="?",
        default="import"
    )

    parser.add_argument(
        "--source",
        choices=["greenelk", "ohana"],
        default="greenelk"
    )

    parser.add_argument("--page", type=int, default=1)
    parser.add_argument("--per-page", type=int, default=3)
    parser.add_argument("--max-pages", type=int, default=2)
    parser.add_argument("--file")

    parser.add_argument("--llm", action="store_true",
                        help="Обработать карточки через LLM API")
    parser.add_argument("--llm-limit", type=int, default=3,
                        help="Максимум товаров за запуск LLM")
    args = parser.parse_args()
    if args.llm:
        from backend import config  # загрузить backend/.env
        from .llm import settings
        settings()
        if args.llm_limit < 1:
            parser.error("--llm-limit должен быть положительным")

    if min(args.page, args.per_page, args.max_pages) < 1:
        parser.error("Pagination values must be positive")

    if args.file and (
        args.mode != "preview" or args.source != "ohana"
    ):
        parser.error("--file is only supported for Ohana preview")

    if args.mode == "preview":

        if args.source == "ohana" and args.file:
            from .sources.ohana import read_feed, parse_catalog

            products, unavailable_ids = parse_catalog(
                read_feed(args.file)
            )

            print(f"Доступных уникальных товаров: {len(products)}")

            start = (args.page - 1) * args.per_page
            stop = start + args.per_page * args.max_pages

            products = products[start:stop]

        else:
            from .usecase import collect_products

            products, unavailable_ids = await collect_products(
                args.page,
                args.per_page,
                args.max_pages,
                args.source
            )

        if args.llm:
            import httpx
            from .llm import analyze, DEFAULT_CATEGORIES
            async with httpx.AsyncClient() as client:
                for product in products[:args.llm_limit]:
                    result, origin = await analyze(
                        client, product.title, product.description, product.category,
                        product.min_age, None, DEFAULT_CATEGORIES
                    )
                    print(product.title, " | возраст:", origin)
                    print(result.model_dump_json(indent=2))
            return

        for product in products:
            print(
                f"{product.external_id} | "
                f"{product.title} | "
                f"{product.price} ₽ | "
                f"{product.category} | "
                f"фото: {len(product.image_urls)}"
            )

        print(f"Показано товаров: {len(products)}")
        print(f"Явно недоступных артикулов: {len(unavailable_ids)}")

        return

    from backend.database import connect_db, close_db
    from .usecase import import_products, refresh_products

    saved_ids = [] if args.llm else None
    await connect_db()

    try:
        if args.mode == "import":

            count = await import_products(
                args.page,
                args.per_page,
                args.max_pages,
                args.source, saved_ids=saved_ids
            )

            print(f"Сохранено товаров: {count}")

        else:

            count = await refresh_products(args.source, saved_ids=saved_ids)

            print(f"Обновлено товаров: {count}")

        if args.llm:
            from .enrich import process
            await process(args.source, args.llm_limit, save=True, saved_ids=saved_ids)

    finally:
        await close_db()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(main())
