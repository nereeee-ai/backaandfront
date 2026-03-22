import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.cart import router as cart_router
from app.api.products import router as products_router
from app.config import settings
from app.database import Base, SessionLocal, engine
from app.seed import seed_if_empty

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_if_empty(db)
    except Exception:
        logger.exception("Не удалось выполнить начальное заполнение БД")
        raise
    finally:
        db.close()
    yield


app = FastAPI(
    title="Каталог товаров API",
    description=(
        "REST API для интерактивного каталога: товары (фильтры, сортировка, поиск, пагинация) "
        "и корзина по заголовку **X-Session-Id** (при первом `POST /api/cart/` сессия создаётся автоматически)."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Session-Id"],
)

app.include_router(products_router, prefix="/api")
app.include_router(cart_router, prefix="/api")


@app.get("/health", tags=["service"])
def health() -> dict[str, str]:
    return {"status": "ok"}
