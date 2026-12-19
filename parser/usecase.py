import asyncio
import logging

import httpx
from pydantic import ValidationError

from .schemas import ParsedProduct
from .sources.greenelk import (
    get_products,
    get_product,
    parse_product
)
from .storage import save_product, deactivate_product,get_external_ids


logger = logging.getLogger(__name__)


async def collect_products(
    page: int = 1,
    per_page: int = 20,
    max_pages: int = 1
) -> tuple[list[ParsedProduct], set[str]]:

    products = []
    unavailable_ids = set()

    async with httpx.AsyncClient(timeout=30.0) as client:

        for current_page in range(page, page + max_pages):

            data = await get_products(
                client,
                current_page,
                per_page
            )

            await asyncio.sleep(0.6)

            items = data["products"]

            if not items:
                break

            for item in items:

                external_id = str(item["id"])

                if item.get("inStock") is False:
                    unavailable_ids.add(external_id)
                    continue

                try:
                    detail = await get_product(
                        client,
                        item["id"]
                    )

                    if detail.get("inStock") is False:
                        unavailable_ids.add(external_id)
                        continue

                    if detail.get("inStock") is not True:
                        continue

                    product = parse_product(detail)

                    products.append(product)

                except httpx.HTTPStatusError as error:

                    if error.response.status_code == 404:
                        unavailable_ids.add(external_id)

                        logger.warning(
                            "Product not found: %s",
                            external_id
                        )

                        continue

                    raise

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

                    continue

                finally:
                    await asyncio.sleep(0.6)

            if not data["hasMore"]:
                break

    return products, unavailable_ids


async def import_products(
    page: int = 1,
    per_page: int = 20,
    max_pages: int = 1
) -> int:

    products, unavailable_ids = await collect_products(
        page,
        per_page,
        max_pages
    )

    saved_count = 0

    active_ids = {
        product.external_id for product in products
    }

    for product in products:
        await save_product(product)
        saved_count += 1

    for external_id in unavailable_ids - active_ids:
        await deactivate_product(
            "greenelk",
            external_id
        )

    return saved_count

async def refresh_products():

    external_ids = await get_external_ids("greenelk")

    updated_count = 0

    async with httpx.AsyncClient(timeout=30.0) as client:

        for external_id in external_ids:

            try:
                detail = await get_product(
                    client,
                    int(external_id)
                )

                if detail.get("inStock") is False:
                    await deactivate_product(
                        "greenelk",
                        external_id
                    )
                    continue

                if detail.get("inStock") is not True:
                    continue

                product = parse_product(detail)

                await save_product(product)

                updated_count += 1

            except httpx.HTTPStatusError as error:

                if error.response.status_code == 404:
                    await deactivate_product(
                        "greenelk",
                        external_id
                    )
                    continue

                raise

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
                    "Failed to refresh product %s: %s",
                    external_id,
                    error
                )

            finally:
                await asyncio.sleep(0.6)

    return updated_count