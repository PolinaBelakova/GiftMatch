from .storage import get_categories, get_product_by_id


async def list_categories():
    categories = await get_categories()

    result = []

    for category in categories:
        result.append(dict(category))

    return result


async def get_product(product_id, user_id):
    if product_id > 2147483647:
        raise ValueError("Товар не найден")

    product = await get_product_by_id(product_id, user_id)

    if product is None:
        raise ValueError("Товар не найден")

    return dict(product)