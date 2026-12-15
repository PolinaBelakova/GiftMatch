from ..database import get_pool


async def get_recommendations(
    min_price,
    max_price,
    category_ids,
    age,
    limit,
    offset,
    user_id
):
    pool = get_pool()

    # Условия фильтрации
    filters = """
        WHERE p.is_active = TRUE

        AND (
            $1::numeric IS NULL
            OR p.price >= $1
        )

        AND (
            $2::numeric IS NULL
            OR p.price <= $2
        )

        AND (
            $3::integer[] IS NULL
            OR EXISTS (
                SELECT 1
                FROM product_category pc
                WHERE pc.product_id = p.id
                    AND pc.category_id = ANY($3)
            )
        )

        AND (
            $4::numeric IS NULL
            OR (
                (p.age_min IS NULL OR p.age_min <= $4)
                AND
                (p.age_max IS NULL OR p.age_max >= $4)
            )
        )
    """

    # Подсчёт общего количества товаров
    count_query = f"""
        SELECT COUNT(*)
        FROM products p
        {filters}
    """

    # Получение рекомендаций
    query = f"""
        WITH interests AS (
            SELECT
                pc.category_id,
                COUNT(*) AS weight

            FROM user_feedback uf

            JOIN product_category pc
                ON uf.product_id = pc.product_id

            WHERE uf.user_id = $5
                AND uf.is_liked = TRUE

            GROUP BY pc.category_id
        )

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

            EXISTS(
                SELECT 1
                FROM user_feedback
                WHERE product_id = p.id
                    AND user_id = $5
                    AND is_liked = TRUE
            ) AS is_liked,

            (
                SELECT COUNT(*)
                FROM user_feedback
                WHERE product_id = p.id
                    AND is_liked = TRUE
            ) AS popularity,

            (
                SELECT COALESCE(SUM(i.weight), 0)

                FROM product_category pc

                JOIN interests i
                    ON pc.category_id = i.category_id

                WHERE pc.product_id = p.id
            ) AS score

        FROM products p

        {filters}

        ORDER BY
            score DESC,
            popularity DESC,
            p.id

        LIMIT $6
        OFFSET $7
    """

    async with pool.acquire() as connection:
        async with connection.transaction(
            isolation="repeatable_read",
            readonly=True
        ):
            total = await connection.fetchval(
                count_query,
                min_price,
                max_price,
                category_ids,
                age
            )

            if offset >= total:
                return total, []

            products = await connection.fetch(
                query,
                min_price,
                max_price,
                category_ids,
                age,
                user_id,
                limit,
                offset
            )

    return total, products