from decimal import Decimal
from pydantic import BaseModel, Field

class ParsedProduct(BaseModel):
    source: str
    external_id: str
    title: str = Field(min_length=1)
    description: str | None = None
    price: Decimal = Field(gt=0)
    category: str
    affiliate_url: str
    image_urls: list[str] = Field(default_factory=list)
    min_age: int | None = Field(default=None, ge=0)