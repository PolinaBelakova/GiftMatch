from ..database import get_pool

async def get_user_by_email(email: str):
    pool = get_pool()

    user = await pool.fetchrow(
        "SELECT * FROM users WHERE email = $1",
        email
    )

    return user

async def create_user(name: str, email: str, password_hash: str):
    pool = get_pool()

    await pool.execute(
        """
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        """,
        name,
        email,
        password_hash
    )

async def get_user_by_id(user_id):
    pool = get_pool()

    return await pool.fetchrow(
        """
        SELECT id, name, email
        FROM users
        WHERE id = $1
        """,
        user_id
    )

async def update_user_name(user_id: int, name: str):
    pool = get_pool()
    user = await pool.fetchrow(
        """
        UPDATE users
        SET name = $1
        WHERE id = $2
        RETURNING id, name, email
        """,
        name,
        user_id
        )
    return user