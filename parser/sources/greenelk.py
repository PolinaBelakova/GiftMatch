import httpx
from bs4 import BeautifulSoup
from ..schemas import ParsedProduct
from ..client import get_json
from ..classifier import classify_category, extract_min_age
BASE_URL = "https://greenelk.ru/v1"

async def get_products(
    client: httpx.AsyncClient,
    page: int = 1,
    per_page: int = 20
):
    return await get_json(
        client,
        f"{BASE_URL}/products",
        params={
            "page": page,
            "per_page": per_page
        }
    )

async def get_product(
    client: httpx.AsyncClient,
    product_id: int
):
    return await get_json(
        client,
        f"{BASE_URL}/products/{product_id}"
    )

def parse_product(data: dict) -> ParsedProduct:
    html = data.get("descriptionHtml") or ""

    description = BeautifulSoup(
        html,
        "html.parser"
    ).get_text(separator=" ", strip=True)

    rubric_path = data.get("rubricPath") or []

    category = classify_category(rubric_path)

    image_urls = data.get("images") or []

    if not image_urls and data.get("image"):
        image_urls = [data["image"]]

    min_age = extract_min_age(description)
    return ParsedProduct(
        source="greenelk",
        external_id=str(data["id"]),
        title=data["name"],
        description=description,
        price=data["price"],
        category=category,
        affiliate_url=data["url"],
        image_urls=image_urls,
        min_age=min_age
    )