import uuid
from typing import Annotated

from fastapi import Header, HTTPException, status


def session_id_optional(
    x_session_id: Annotated[str | None, Header(alias="X-Session-Id")] = None,
) -> str | None:
    if x_session_id is None or not x_session_id.strip():
        return None
    return x_session_id.strip()


def session_id_required(
    x_session_id: Annotated[str | None, Header(alias="X-Session-Id")] = None,
) -> str:
    if x_session_id is None or not x_session_id.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Укажите заголовок X-Session-Id для работы с корзиной.",
        )
    return x_session_id.strip()


def new_session_id() -> str:
    return str(uuid.uuid4())
