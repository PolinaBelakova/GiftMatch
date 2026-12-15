from ..database import get_pool


async def get_categories():
    pool = get_pool()

    categories = await pool.fetch("""
        SELECT id, name
        FROM category
        ORDER BY name
    """)

    return categories


async def get_product_by_id(product_id, user_id):
    pool = get_pool()

    product = await pool.fetchrow("""
        SELECT
            p.id,
            p.title,
            p.description,
            p.price,
            p.affiliate_url,

            ARRAY(
                SELECT url
                FROM product_photos
                WHERE product_id = p.id
                ORDER BY id
            ) AS image_urls,

            EXISTS(
                SELECT 1
                FROM user_feedback
                WHERE product_id = p.id
                    AND user_id = $2
                    AND is_liked = TRUE
            ) AS is_liked

        FROM products p
        WHERE p.id = $1
            AND p.is_active = TRUE
    """, product_id, user_id)

    return product