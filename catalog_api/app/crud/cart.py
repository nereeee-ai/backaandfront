import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import Cart, CartItem, Product


def get_cart_by_session(db: Session, session_id: str) -> Cart | None:
    stmt = select(Cart).where(Cart.session_id == session_id).options(joinedload(Cart.items).joinedload(CartItem.product))
    return db.scalars(stmt).unique().first()


def get_or_create_cart(db: Session, session_id: str) -> Cart:
    cart = get_cart_by_session(db, session_id)
    if cart:
        return cart
    cart = Cart(session_id=session_id)
    db.add(cart)
    db.flush()
    return cart


def get_cart_item(db: Session, item_id: int, session_id: str) -> CartItem | None:
    stmt = (
        select(CartItem)
        .join(Cart)
        .where(CartItem.id == item_id, Cart.session_id == session_id)
        .options(joinedload(CartItem.product))
    )
    return db.scalars(stmt).first()


def add_item(db: Session, session_id: str, product_id: uuid.UUID, quantity: int) -> Cart:
    cart = get_or_create_cart(db, session_id)
    stmt = select(CartItem).where(CartItem.cart_id == cart.id, CartItem.product_id == product_id)
    existing = db.scalars(stmt).first()
    if existing:
        existing.quantity += quantity
    else:
        db.add(CartItem(cart_id=cart.id, product_id=product_id, quantity=quantity))
    db.commit()
    db.refresh(cart)
    return get_cart_by_session(db, session_id)  # type: ignore[return-value]


def update_item_quantity(db: Session, item_id: int, session_id: str, quantity: int) -> CartItem | None:
    item = get_cart_item(db, item_id, session_id)
    if not item:
        return None
    item.quantity = quantity
    db.commit()
    db.refresh(item)
    return item


def delete_item(db: Session, item_id: int, session_id: str) -> bool:
    item = get_cart_item(db, item_id, session_id)
    if not item:
        return False
    db.delete(item)
    db.commit()
    return True


def product_exists(db: Session, product_id: uuid.UUID) -> bool:
    return db.get(Product, product_id) is not None
