import uuid
from decimal import Decimal

from sqlalchemy import Select, func, or_, select
from sqlalchemy.orm import Session

from app.models import Product


def get_product(db: Session, product_id: uuid.UUID) -> Product | None:
    return db.get(Product, product_id)


def list_products(
    db: Session,
    *,
    category: str | None,
    min_price: Decimal | None,
    max_price: Decimal | None,
    search: str | None,
    sort_field: str,
    sort_desc: bool,
    limit: int,
    offset: int,
) -> tuple[list[Product], int]:
    stmt: Select[tuple[Product]] = select(Product)
    count_stmt = select(func.count()).select_from(Product)

    if category:
        stmt = stmt.where(Product.category == category)
        count_stmt = count_stmt.where(Product.category == category)
    if min_price is not None:
        stmt = stmt.where(Product.price >= min_price)
        count_stmt = count_stmt.where(Product.price >= min_price)
    if max_price is not None:
        stmt = stmt.where(Product.price <= max_price)
        count_stmt = count_stmt.where(Product.price <= max_price)
    if search:
        pattern = f"%{search}%"
        cond = or_(Product.name.ilike(pattern), Product.description.ilike(pattern))
        stmt = stmt.where(cond)
        count_stmt = count_stmt.where(cond)

    order_col = Product.price if sort_field == "price" else Product.name
    stmt = stmt.order_by(order_col.desc() if sort_desc else order_col.asc())

    total = int(db.scalar(count_stmt) or 0)
    stmt = stmt.offset(offset).limit(limit)
    rows = list(db.scalars(stmt).all())
    return rows, total
