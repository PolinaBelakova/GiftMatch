import asyncio
import httpx

from datetime import datetime, timezone
from email.utils import parsedate_to_datetime


RETRY_STATUSES = {429, 500, 502, 503, 504}
MAX_ATTEMPTS = 3


def get_retry_delay(
    response: httpx.Response,
    attempt: int
) -> float:

    retry_after = response.headers.get("Retry-After")

    if retry_after:
        try:
            return max(0, int(retry_after))
        except ValueError:
            try:
                retry_date = parsedate_to_datetime(retry_after)

                if retry_date.tzinfo is None:
                    retry_date = retry_date.replace(
                        tzinfo=timezone.utc
                    )

                return max(
                    0,
                    (retry_date - datetime.now(timezone.utc))
                    .total_seconds()
                )

            except (ValueError, TypeError, OverflowError):
                pass

    return 2 ** attempt


async def get_json(
    client: httpx.AsyncClient,
    url: str,
    params: dict | None = None
):

    for attempt in range(1, MAX_ATTEMPTS + 1):

        try:
            response = await client.get(
                url,
                params=params
            )

            response.raise_for_status()

            return response.json()

        except (
            httpx.TimeoutException,
            httpx.NetworkError,
            httpx.RemoteProtocolError
        ):

            if attempt == MAX_ATTEMPTS:
                raise

            await asyncio.sleep(2 ** attempt)

        except httpx.HTTPStatusError as error:

            if error.response.status_code not in RETRY_STATUSES:
                raise

            if attempt == MAX_ATTEMPTS:
                raise

            delay = get_retry_delay(
                error.response,
                attempt
            )

            if delay > 60:
                raise

            await asyncio.sleep(delay)