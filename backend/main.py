from fastapi import FastAPI
from .users.handler import router
from contextlib import asynccontextmanager
from .database import connect_db, close_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    
    try:
        yield
    finally:
        await close_db()

app = FastAPI(lifespan=lifespan)
app.include_router(router)