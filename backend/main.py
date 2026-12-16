from contextlib import asynccontextmanager
from fastapi import FastAPI

from .database import connect_db, close_db

from .users.handler import router as users_router
from .products.handler import router as products_router
from .recommendations.handler import router as recommendations_router
from .feedback.handler import router as feedback_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()

    try:
        yield
    finally:
        await close_db()


app = FastAPI(lifespan=lifespan)

app.include_router(users_router, prefix="/api")
app.include_router(products_router, prefix="/api")
app.include_router(recommendations_router, prefix="/api")
app.include_router(feedback_router, prefix="/api")