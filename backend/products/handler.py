from fastapi import APIRouter, HTTPException, Depends, Path

from .usecase import list_categories, get_product
from .schemas import Category, ProductDetail
from ..auth import optional_user_id


router = APIRouter(tags=["Products"])


@router.get("/categories", response_model=list[Category])
async def get_all_categories():
    categories = await list_categories()

    return categories


@router.get("/products/{product_id}", response_model=ProductDetail)
async def get_one_product(
    product_id: int = Path(ge=1),
    user_id: int | None = Depends(optional_user_id)
):
    try:
        product = await get_product(product_id, user_id)

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    return product