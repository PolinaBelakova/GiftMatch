import logging

import httpx
from pydantic import ValidationError

from .schemas import ParsedProduct
from .sources import greenelk, ohana
from .storage import save_product, deactivate_product, get_external_ids

logger = logging.getLogger(__name__)

SOURCES = {
    greenelk.SOURCE: greenelk,
    ohana.SOURCE: ohana
}


def get_source(source_name: str):
    if source_name not in SOURCES:
        raise ValueError(f"Unknown source: {source_name}")

    return SOURCES[source_name]


async def collect_products(
    page: int = 1,
    per_page: int = 20,
    max_pages: int = 1,
    source_name: str = "greenelk"
) -> tuple[list[ParsedProduct], set[str]]:
    source = get_source(source_name)

    async with httpx.AsyncClient(timeout=30.0) as client:
        return await source.collect_products(
            client,
            page,
            per_page,
            max_pages
        )


async def import_products(
    page: int = 1,
    per_page: int = 20,
    max_pages: int = 1,
    source_name: str = "greenelk",
    saved_ids: list[int] | None = None
) -> int:
    products, unavailable_ids = await collect_products(
        page,
        per_page,
        max_pages,
        source_name
    )

    saved_count = 0

    active_ids = {
        product.external_id for product in products
    }

    for product in products:
        await save_and_track(product, saved_ids)
        saved_count += 1

    for external_id in unavailable_ids - active_ids:
        await deactivate_product(source_name, external_id)

    return saved_count


async def refresh_products(
    source_name: str = "greenelk",
    saved_ids: list[int] | None = None
) -> int:
    source = get_source(source_name)

    external_ids = await get_external_ids(source_name)

    updated_count = 0

    async with httpx.AsyncClient(timeout=30.0) as client:
        if hasattr(source, "refresh_catalog"):
            products, unavailable_ids = await source.refresh_catalog(
                client, external_ids
            )
            for product in products:
                await save_and_track(product, saved_ids)
                updated_count += 1
            for external_id in unavailable_ids:
                await deactivate_product(source_name, external_id)

            return updated_count

        for external_id in external_ids:
            try:
                product = await source.fetch_product(
                    client,
                    external_id
                )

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
                continue

            if product is None:
                await deactivate_product(source_name, external_id)
                continue

            await save_and_track(product, saved_ids)
            updated_count += 1

    return updated_count


async def save_and_track(product, saved_ids):
    product_id = await save_product(product)
    if saved_ids is not None:
        saved_ids.append(product_id)
