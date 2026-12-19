from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse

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


BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend" / "dist"


@app.get("/{path:path}", include_in_schema=False)
async def serve_frontend(path: str):

    if path == "api" or path.startswith("api/"):
        raise HTTPException(status_code=404, detail="Not found")

    file_path = (FRONTEND_DIR / path).resolve()

    if not file_path.is_relative_to(FRONTEND_DIR.resolve()):
        raise HTTPException(status_code=404, detail="Not found")

    if file_path.is_file():
        return FileResponse(file_path)

    if path.startswith("assets/") or Path(path).suffix:
        raise HTTPException(status_code=404, detail="File not found")

    index_file = FRONTEND_DIR / "index.html"

    if index_file.is_file():
        return FileResponse(index_file)

    raise HTTPException(
        status_code=404,
        detail="Frontend is not built"
    )