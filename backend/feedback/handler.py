from fastapi import APIRouter, HTTPException, Depends, Path, Response

from . import usecase
from ..auth import get_current_user_id
from ..products.schemas import ProductCard

router = APIRouter(tags=["Feedback"])
@router.get("/favorites", response_model=list[ProductCard])
async def get_favorites(
    user_id: int = Depends(get_current_user_id)
):
    return await usecase.get_favorites(user_id)

@router.put(
    "/feedback/{product_id}",
    status_code=201,
    response_class=Response,
    responses={
        204: {"description": "Product already in favorites"},
        404: {"description": "Product not found"}
    }
)
async def add_favorite(
    product_id: int = Path(ge=1),
    user_id: int = Depends(get_current_user_id)
):
    try:
        created = await usecase.add_favorite(
            user_id,
            product_id
        )

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    if created:
        return Response(status_code=201)

    return Response(status_code=204)

@router.delete("/feedback/{product_id}", status_code=204)
async def delete_favorite(
    product_id: int = Path(ge=1),
    user_id: int = Depends(get_current_user_id)
):
    await usecase.delete_favorite(user_id, product_id)

    return Response(status_code=204)

