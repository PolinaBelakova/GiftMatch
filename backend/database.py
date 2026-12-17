import asyncpg
from .config import DATABASE_URL

pool = None


async def connect_db():
    global pool
    pool = await asyncpg.create_pool(DATABASE_URL,min_size=1,max_size=5)


async def close_db():
    global pool

    if pool is not None:
        await pool.close()
        pool = None


def get_pool():
    if pool is None:
        raise RuntimeError("База данных не подключена")

    return pool