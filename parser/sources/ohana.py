import logging
import re
import xml.etree.ElementTree as ET
from collections import defaultdict
from decimal import Decimal, InvalidOperation
from pathlib import Path

import httpx
from pydantic import ValidationError

from ..schemas import ParsedProduct

SOURCE = "ohana"
FEED_URL = "https://ohanamarket.ru/feed/yandex.yml"
MAX_FEED_BYTES = 20 * 1024 * 1024

logger = logging.getLogger(__name__)


async def get_feed(client: httpx.AsyncClient) -> ET.Element:
    content = bytearray()

    async with client.stream("GET", FEED_URL) as response:
        response.raise_for_status()

        async for chunk in response.aiter_bytes():
            content.extend(chunk)

            if len(content) > MAX_FEED_BYTES:
                raise ValueError("Ohana feed exceeds size limit")

    return ET.fromstring(content)


def read_feed(path: str) -> ET.Element:
    with Path(path).open("rb") as file:
        content = file.read(MAX_FEED_BYTES + 1)

    if len(content) > MAX_FEED_BYTES:
        raise ValueError("Ohana feed exceeds size limit")

    return ET.fromstring(content)


def get_price(offer: ET.Element) -> Decimal:
    if offer.findtext("currencyId") not in {"RUR", "RUB"}:
        raise ValueError("Unsupported currency")

    try:
        price = Decimal(offer.findtext("price") or "")
    except InvalidOperation as error:
        raise ValueError("Invalid price") from error

    if not price.is_finite() or price <= 0:
        raise ValueError("Invalid price")

    return price


def get_availability(offer: ET.Element) -> bool | None:
    available = offer.get("available")

    if available == "false":
        return False

    count = offer.findtext("count")

    if count is not None:
        try:
            if int(count) == 0:
                return False
            if int(count) < 0:
                return None
        except ValueError:
            return None

    if available == "true":
        return True

    return None


def classify_ohana_category(name: str) -> str:
    name = name.lower()

    if any(word in name for word in (
        "полотен", "текстил", "постель", "плед", "одеял",
        "простын", "наволоч", "пододеяль", "скатерт", "подуш"
    )):
        return "Для дома"

    if any(word in name for word in (
        "аксессуар", "сумк", "ремн", "шарф", "шапк"
    )):
        return "Аксессуары"

    if any(word in name for word in (
        "брюк", "халат", "комплект", "футбол", "пижам",
        "сороч", "туник", "шорт", "носк", "худи",
        "водолаз", "юбк", "лонгслив", "майк", "жилет",
        "плать", "блуз", "свит", "толстов", "трус",
        "легин", "лосин", "костюм", "одежд", "трико"
    )):
        return "Одежда"

    return "Другое"


def parse_product(
    offer: ET.Element,
    category_names: dict[str, str]
) -> ParsedProduct:
    title = offer.findtext("name") or ""
    title = re.sub(
        r",\s*размер\s+.*$",
        "",
        title,
        flags=re.IGNORECASE
    ).strip()

    image_urls = list(dict.fromkeys(
        picture.text.strip()
        for picture in offer.findall("picture")
        if picture.text and picture.text.strip()
    ))

    category_id = offer.findtext("categoryId") or ""
    category = classify_ohana_category(
        category_names.get(category_id, "")
    )

    external_id = (offer.findtext("vendorCode") or "").strip()
    url = (offer.findtext("url") or "").strip()
    if not external_id or not title or not url:
        raise ValueError("Incomplete product")

    # YML может содержать возраст отдельно от описания и размера одежды.
    age_tag = offer.find("age")
    min_age = None
    if age_tag is not None and age_tag.get("unit") == "year":
        years = (age_tag.text or "").strip().rstrip("+")
        if years.isdecimal() and len(years) <= 2:
            min_age = int(years)

    return ParsedProduct(
        source=SOURCE,
        external_id=external_id,
        title=title,
        description=offer.findtext("description"),
        price=get_price(offer),
        category=category,
        affiliate_url=url,
        image_urls=image_urls,
        min_age=min_age
    )


def parse_catalog(
    root: ET.Element
) -> tuple[list[ParsedProduct], set[str]]:
    if root.tag != "yml_catalog":
        raise ValueError("Unexpected XML format")

    category_names = {
        category.get("id"): category.text or ""
        for category in root.findall("./shop/categories/category")
        if category.get("id")
    }

    offers = root.findall("./shop/offers/offer")

    if not offers:
        raise ValueError("Ohana feed is empty or incomplete")

    groups = defaultdict(list)

    for offer in offers:
        external_id = (offer.findtext("vendorCode") or "").strip()
        if external_id:
            groups[external_id].append(offer)
        else:
            logger.warning("Offer without vendorCode: %s", offer.get("id"))

    if not groups:
        raise ValueError("Ohana feed has no valid identifiers")

    products = []
    unavailable_ids = set()

    for external_id, variants in groups.items():
        urls = {variant.findtext("url") for variant in variants}
        if len(urls) != 1 or not next(iter(urls)):
            logger.warning("Conflicting URLs for article %s", external_id)
            continue

        statuses = [get_availability(variant) for variant in variants]

        if all(status is False for status in statuses):
            unavailable_ids.add(external_id)
            continue

        available_products = []

        for variant, status in zip(variants, statuses):
            if status is not True:
                continue

            try:
                product = parse_product(variant, category_names)
                available_products.append(product)
            except (ValidationError, ValueError, TypeError) as error:
                logger.warning(
                    "Failed to parse Ohana article %s: %s",
                    external_id, error
                )

        if available_products:
            products.append(
                min(available_products, key=lambda product: product.price)
            )

    return products, unavailable_ids


async def collect_products(
    client: httpx.AsyncClient,
    page: int = 1,
    per_page: int = 20,
    max_pages: int = 1
) -> tuple[list[ParsedProduct], set[str]]:
    if min(page, per_page, max_pages) < 1:
        raise ValueError("Pagination values must be positive")

    root = await get_feed(client)
    products, unavailable_ids = parse_catalog(root)

    # Paginate unique models, not individual sizes.
    start = (page - 1) * per_page
    stop = start + per_page * max_pages

    return products[start:stop], unavailable_ids


async def refresh_catalog(
    client: httpx.AsyncClient,
    external_ids: list[str]
) -> tuple[list[ParsedProduct], set[str]]:
    if not external_ids:
        return [], set()

    # One feed request for all existing products.
    root = await get_feed(client)
    products, unavailable_ids = parse_catalog(root)

    known_ids = set(external_ids)
    found_ids = {product.external_id for product in products}

    missing_ids = known_ids - found_ids - unavailable_ids
    if missing_ids:
        logger.warning(
            "Ohana: %s existing articles missing or uncertain; "
            "their previous availability is preserved",
            len(missing_ids)
        )

    return (
        [product for product in products if product.external_id in known_ids],
        unavailable_ids & known_ids
    )
