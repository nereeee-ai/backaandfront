import uuid
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class ProductListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    price: Decimal
    image: str
    category: str


class ProductDetail(ProductListItem):
    description: str


class PaginatedProducts(BaseModel):
    count: int
    next: str | None
    previous: str | None
    results: list[ProductListItem]


class CartAddBody(BaseModel):
    product_id: uuid.UUID
    quantity: int = Field(default=1, ge=1, le=9999)


class CartItemUpdateBody(BaseModel):
    quantity: int = Field(ge=1, le=9999)


class CartLineItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: uuid.UUID
    product_name: str
    quantity: int
    unit_price: Decimal
    line_total: Decimal


class CartResponse(BaseModel):
    session_id: str
    items: list[CartLineItem]
    total: Decimal


class CartAddResponse(BaseModel):
    session_id: str
    message: str = "Товар добавлен в корзину"


class ErrorDetail(BaseModel):
    detail: str


class ValidationErrorItem(BaseModel):
    loc: list[str | int]
    msg: str
    type: str


class HTTPValidationError(BaseModel):
    detail: list[ValidationErrorItem]
