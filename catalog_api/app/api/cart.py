from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.api.deps import new_session_id, session_id_optional, session_id_required
from app.crud import cart as cart_crud
from app.database import get_db
from app.schemas import CartAddBody, CartAddResponse, CartItemUpdateBody, CartLineItem, CartResponse

router = APIRouter(prefix="/cart", tags=["cart"])


def _cart_to_response(session_id: str, db: Session) -> CartResponse:
    cart = cart_crud.get_cart_by_session(db, session_id)
    items_out: list[CartLineItem] = []
    total = Decimal("0")
    if cart and cart.items:
        for line in cart.items:
            unit = line.product.price
            line_total = unit * line.quantity
            total += line_total
            items_out.append(
                CartLineItem(
                    id=line.id,
                    product_id=line.product_id,
                    product_name=line.product.name,
                    quantity=line.quantity,
                    unit_price=unit,
                    line_total=line_total,
                )
            )
    return CartResponse(session_id=session_id, items=items_out, total=total)


@router.post("/", response_model=CartAddResponse, status_code=status.HTTP_201_CREATED)
def add_to_cart(
    body: CartAddBody,
    response: Response,
    db: Annotated[Session, Depends(get_db)],
    sid_opt: Annotated[str | None, Depends(session_id_optional)],
) -> CartAddResponse:
    sid = sid_opt
    created_new = False
    if not sid:
        sid = new_session_id()
        created_new = True
    if not cart_crud.product_exists(db, body.product_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Товар не найден.")
    cart_crud.add_item(db, sid, body.product_id, body.quantity)
    if created_new:
        response.headers["X-Session-Id"] = sid
    return CartAddResponse(session_id=sid)


@router.get("/", response_model=CartResponse)
def get_cart(
    db: Annotated[Session, Depends(get_db)],
    session_id: Annotated[str, Depends(session_id_required)],
) -> CartResponse:
    return _cart_to_response(session_id, db)


@router.put("/{item_id}/", response_model=CartLineItem)
def update_cart_item(
    item_id: int,
    body: CartItemUpdateBody,
    db: Annotated[Session, Depends(get_db)],
    session_id: Annotated[str, Depends(session_id_required)],
) -> CartLineItem:
    item = cart_crud.update_item_quantity(db, item_id, session_id, body.quantity)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Позиция корзины не найдена.")
    unit = item.product.price
    return CartLineItem(
        id=item.id,
        product_id=item.product_id,
        product_name=item.product.name,
        quantity=item.quantity,
        unit_price=unit,
        line_total=unit * item.quantity,
    )


@router.delete("/{item_id}/", status_code=status.HTTP_204_NO_CONTENT)
def delete_cart_item(
    item_id: int,
    db: Annotated[Session, Depends(get_db)],
    session_id: Annotated[str, Depends(session_id_required)],
) -> None:
    ok = cart_crud.delete_item(db, item_id, session_id)
    if not ok:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Позиция корзины не найдена.")
