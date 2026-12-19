import asyncio
import logging

import httpx
from bs4 import BeautifulSoup
from pydantic import ValidationError

from ..schemas import ParsedProduct
from ..client import get_json
from ..classifier import classify_category, extract_min_age

BASE_URL = "https://greenelk.ru/v1"
SOURCE = "greenelk"
REQUEST_DELAY = 0.6

logger = logging.getLogger(__name__)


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
        source=SOURCE,
        external_id=str(data["id"]),
        title=data["name"],
        description=description,
        price=data["price"],
        category=category,
        affiliate_url=data["url"],
        image_urls=image_urls,
        min_age=min_age
    )


async def fetch_product(
    client: httpx.AsyncClient,
    external_id: str
) -> ParsedProduct | None:
    try:
        detail = await get_product(client, int(external_id))

        if str(detail["id"]) != external_id:
            raise ValueError("Unexpected product ID")

        if detail.get("inStock") is False:
            return None

        if detail.get("inStock") is not True:
            raise ValueError("Unknown availability")

        return parse_product(detail)

    except httpx.HTTPStatusError as error:
        if error.response.status_code == 404:
            logger.warning("Product not found: %s", external_id)
            return None

        raise

    finally:
        await asyncio.sleep(REQUEST_DELAY)


async def collect_products(
    client: httpx.AsyncClient,
    page: int = 1,
    per_page: int = 20,
    max_pages: int = 1
) -> tuple[list[ParsedProduct], set[str]]:
    products = []
    unavailable_ids = set()

    for current_page in range(page, page + max_pages):
        data = await get_products(client, current_page, per_page)

        await asyncio.sleep(REQUEST_DELAY)

        items = data["products"]

        if not items:
            break

        for item in items:
            external_id = str(item["id"])

            if item.get("inStock") is False:
                unavailable_ids.add(external_id)
                continue

            try:
                product = await fetch_product(client, external_id)

                if product is None:
                    unavailable_ids.add(external_id)
                    continue

                products.append(product)

            except (
                httpx.TimeoutException,
                httpx.NetworkError,
                httpx.RemoteProtocolError,
                ValidationError,
                KeyError,
                TypeError,
                ValueError
            ) as error:
                logger.warning(
                    "Failed to process product %s: %s",
                    external_id,
                    error
                )

        if not data["hasMore"]:
            break

    return products, unavailable_ids
