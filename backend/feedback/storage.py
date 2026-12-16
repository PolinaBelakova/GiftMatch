from ..database import get_pool


async def get_favorites(user_id: int):
    pool = get_pool()

    products = await pool.fetch(
        """
        SELECT
            p.id,
            p.title,
            p.description,
            p.price,

            ARRAY(
                SELECT url
                FROM product_photos
                WHERE product_id = p.id
                ORDER BY id
            ) AS image_urls,

            f.is_liked

        FROM products p
        JOIN user_feedback f ON p.id = f.product_id

        WHERE f.user_id = $1
            AND f.is_liked = TRUE
            AND p.is_active = TRUE

        ORDER BY p.id
        """,
        user_id
    )

    return products


async def add_favorite(user_id: int, product_id: int):
    pool = get_pool()

    feedback = await pool.fetchrow(
        """
        INSERT INTO user_feedback (user_id, product_id, is_liked)
        VALUES ($1, $2, TRUE)

        ON CONFLICT (user_id, product_id)
        DO UPDATE SET is_liked = TRUE
        WHERE user_feedback.is_liked = FALSE

        RETURNING id
        """,
        user_id,
        product_id
    )

    return feedback


async def delete_favorite(user_id: int, product_id: int):
    pool = get_pool()

    await pool.execute(
        """
        DELETE FROM user_feedback
        WHERE user_id = $1
            AND product_id = $2
        """,
        user_id,
        product_id
    )