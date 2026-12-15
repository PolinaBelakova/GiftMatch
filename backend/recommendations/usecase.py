from decimal import Decimal

from .storage import get_recommendations


async def list_recommendations(
    min_price,
    max_price,
    category_ids,
    age,
    limit,
    offset,
    user_id
):
    if min_price is not None and max_price is not None:
        if min_price > max_price:
            raise ValueError(
                "Минимальная цена не может быть больше максимальной"
            )

    if age is not None:
        age = Decimal(age)

    if category_ids is not None:
        category_ids = [
            category_id
            for category_id in category_ids
            if category_id <= 2147483647
        ]

    total, products = await get_recommendations(
        min_price,
        max_price,
        category_ids,
        age,
        limit,
        offset,
        user_id
    )

    result = []

    for product in products:
        item = dict(product)

        item.pop("score")
        item.pop("popularity")

        result.append(item)

    return {
        "total": total,
        "items": result
    }