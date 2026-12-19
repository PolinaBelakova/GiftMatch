from backend.database import get_pool
from .schemas import ParsedProduct


async def save_product(product: ParsedProduct) -> int:
    pool = get_pool()

    async with pool.acquire() as connection:
        async with connection.transaction():

            product_id = await connection.fetchval(
                """
                INSERT INTO products (
                    source,
                    external_id,
                    title,
                    description,
                    price,
                    age_min,
                    affiliate_url,
                    is_active
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE)

                ON CONFLICT (source, external_id)
                DO UPDATE SET
                    title = EXCLUDED.title,
                    description = EXCLUDED.description,
                    price = EXCLUDED.price,
                    age_min = EXCLUDED.age_min,
                    affiliate_url = EXCLUDED.affiliate_url,
                    is_active = TRUE

                RETURNING id
                """,
                product.source,
                product.external_id,
                product.title,
                product.description,
                product.price,
                product.min_age,
                product.affiliate_url
            )

            await connection.execute(
                """
                DELETE FROM product_photos
                WHERE product_id = $1
                """,
                product_id
            )

            for url in dict.fromkeys(product.image_urls):
                await connection.execute(
                    """
                    INSERT INTO product_photos (product_id, url)
                    VALUES ($1, $2)
                    """,
                    product_id,
                    url
                )

            category_id = await connection.fetchval(
                """
                SELECT id
                FROM category
                WHERE name = $1
                """,
                product.category
            )

            if category_id is None:
                raise ValueError(
                    f"Category not found: {product.category}"
                )

            await connection.execute(
                """
                DELETE FROM product_category
                WHERE product_id = $1
                """,
                product_id
            )

            await connection.execute(
                """
                INSERT INTO product_category (
                    product_id,
                    category_id
                )
                VALUES ($1, $2)
                """,
                product_id,
                category_id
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
