from __future__ import annotations

from fastapi import APIRouter, Header, HTTPException, status

from app.schemas.admin import AdminSettingsResponse, AdminSettingsUpdate
from app.services.admin_settings import AdminSettingsService, require_admin

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/settings", response_model=AdminSettingsResponse)
async def get_settings(x_admin_token: str | None = Header(default=None)) -> AdminSettingsResponse:
    try:
        require_admin(x_admin_token)
    except PermissionError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc
    return AdminSettingsService.load()


@router.put("/settings", response_model=AdminSettingsResponse)
async def update_settings(
    payload: AdminSettingsUpdate,
    x_admin_token: str | None = Header(default=None),
) -> AdminSettingsResponse:
    try:
        require_admin(x_admin_token)
    except PermissionError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc
    return AdminSettingsService.update(payload)
