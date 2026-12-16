from . import storage
from ..products.usecase import get_product

async def get_favorites(user_id: int):
    products = await storage.get_favorites(user_id)

    result = []

    for product in products:
        result.append(dict(product))

    return result

async def add_favorite(user_id: int, product_id: int):
    await get_product(product_id, user_id)

    feedback = await storage.add_favorite(
        user_id,
        product_id
    )

    return feedback is not None

async def delete_favorite(user_id: int, product_id: int):
    if product_id > 2147483647:
        return

    await storage.delete_favorite(user_id, product_id)