from decimal import Decimal
from typing import Annotated
from urllib.parse import urlencode
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session

from app.crud import products as products_crud
from app.database import get_db
from app.schemas import PaginatedProducts, ProductDetail, ProductListItem

router = APIRouter(prefix="/products", tags=["products"])

MAX_LIMIT = 100


def _merge_query_url(request: Request, updates: dict[str, str]) -> str:
    params = list(request.query_params.multi_items())
    merged: dict[str, str] = {}
    for k, v in params:
        merged[k] = v
    merged.update(updates)
    return str(request.url.replace(query=urlencode(list(merged.items()))))


@router.get("/", response_model=PaginatedProducts)
def list_products(
    request: Request,
    db: Annotated[Session, Depends(get_db)],
    category: Annotated[str | None, Query(description="Точное совпадение категории")] = None,
    min_price: Annotated[Decimal | None, Query(ge=0, description="Минимальная цена")] = None,
    max_price: Annotated[Decimal | None, Query(ge=0, description="Максимальная цена")] = None,
    search: Annotated[str | None, Query(description="Поиск в названии и описании")] = None,
    sort_by: Annotated[str, Query(description="price или name")] = "name",
    sort_order: Annotated[str, Query(description="asc или desc")] = "asc",
    limit: Annotated[int, Query(ge=1, le=MAX_LIMIT)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> PaginatedProducts:
    if sort_by not in ("price", "name"):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="sort_by должен быть 'price' или 'name'.",
        )
    order = sort_order.lower()
    if order not in ("asc", "desc"):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="sort_order должен быть 'asc' или 'desc'.",
        )
    if min_price is not None and max_price is not None and min_price > max_price:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="min_price не может быть больше max_price.",
        )

    rows, total = products_crud.list_products(
        db,
        category=category,
        min_price=min_price,
        max_price=max_price,
        search=search,
        sort_field=sort_by,
        sort_desc=order == "desc",
        limit=limit,
        offset=offset,
    )

    next_url = None
    if offset + limit < total:
        next_url = _merge_query_url(request, {"offset": str(offset + limit), "limit": str(limit)})
    previous_url = None
    if offset > 0:
        prev_offset = max(0, offset - limit)
        previous_url = _merge_query_url(request, {"offset": str(prev_offset), "limit": str(limit)})

    return PaginatedProducts(
        count=total,
        next=next_url,
        previous=previous_url,
        results=[ProductListItem.model_validate(r) for r in rows],
    )


@router.get("/{product_id}/", response_model=ProductDetail)
def get_product(
    product_id: UUID,
    db: Annotated[Session, Depends(get_db)],
) -> ProductDetail:
    product = products_crud.get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден.")
    return ProductDetail.model_validate(product)
