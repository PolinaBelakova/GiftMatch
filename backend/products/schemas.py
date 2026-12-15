from pydantic import BaseModel


class Category(BaseModel):
    id: int
    name: str


class ProductCard(BaseModel):
    id: int
    title: str
    description: str | None
    price: float
    image_urls: list[str]
    is_liked: bool


class ProductDetail(ProductCard):
    affiliate_url: str