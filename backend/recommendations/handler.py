from decimal import Decimal

from fastapi import APIRouter, Depends, Query, HTTPException
from pydantic import BaseModel, PositiveInt

from .usecase import list_recommendations
from ..products.schemas import ProductCard
from ..auth import optional_user_id


router = APIRouter(tags=["Recommendations"])


class RecommendationsResponse(BaseModel):
    total: int
    items: list[ProductCard]


@router.get(
    "/recommendations",
    response_model=RecommendationsResponse
)
async def get_all_recommendations(
    min_price: Decimal | None = Query(None, ge=0),
    max_price: Decimal | None = Query(None, ge=0),
    category_ids: list[PositiveInt] | None = Query(None),
    age: int | None = Query(None, ge=0),
    limit: int = Query(12, ge=1, le=100),
    offset: int = Query(0, ge=0),
    user_id: int | None = Depends(optional_user_id)
):
    try:
        recommendations = await list_recommendations(
            min_price,
            max_price,
            category_ids,
            age,
            limit,
            offset,
            user_id
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=[
                {
                    "loc": ["query", "max_price"],
                    "msg": str(error),
                    "type": "value_error"
                }
            ]
        )

    return recommendations