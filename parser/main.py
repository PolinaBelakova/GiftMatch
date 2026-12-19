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

    args = parser.parse_args()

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

    await connect_db()

    try:
        if args.mode == "import":

            count = await import_products(
                args.page,
                args.per_page,
                args.max_pages,
                args.source
            )

            print(f"Сохранено товаров: {count}")

        else:

            count = await refresh_products(args.source)

            print(f"Обновлено товаров: {count}")

    finally:
        await close_db()


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(main())