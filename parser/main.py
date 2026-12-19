import asyncio
import argparse
import logging

from backend.database import connect_db, close_db

from .usecase import (
    import_products,
    refresh_products
)


logging.basicConfig(
    level=logging.WARNING,
    format="%(levelname)s: %(message)s"
)


async def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "mode",
        choices=["import", "refresh"],
        nargs="?",
        default="import"
    )

    args = parser.parse_args()

    await connect_db()

    try:

        if args.mode == "import":

            count = await import_products(
                page=1,
                per_page=3,
                max_pages=2
            )

            print(f"Сохранено товаров: {count}")

        elif args.mode == "refresh":

            count = await refresh_products()

            print(f"Обновлено товаров: {count}")

    finally:
        await close_db()


if __name__ == "__main__":
    asyncio.run(main())