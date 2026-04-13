from __future__ import annotations

from pathlib import Path

from app.core.config import settings
from app.schemas.admin import AdminSettingsResponse, AdminSettingsUpdate


SETTINGS_PATH = Path("./data/admin_settings.json")


class AdminSettingsService:
    @staticmethod
    def load() -> AdminSettingsResponse:
        if SETTINGS_PATH.exists():
            return AdminSettingsResponse.model_validate_json(SETTINGS_PATH.read_text(encoding="utf-8"))
        payload = AdminSettingsResponse(clinic_branding=settings.clinic_branding)
        SETTINGS_PATH.parent.mkdir(parents=True, exist_ok=True)
        SETTINGS_PATH.write_text(payload.model_dump_json(indent=2), encoding="utf-8")
        return payload

    @staticmethod
    def update(update: AdminSettingsUpdate) -> AdminSettingsResponse:
        current = AdminSettingsService.load()
        merged = current.model_copy(
            update={key: value for key, value in update.model_dump().items() if value is not None}
        )
        SETTINGS_PATH.write_text(merged.model_dump_json(indent=2), encoding="utf-8")
        return merged


def require_admin(token: str | None) -> None:
    if token != settings.admin_token:
        raise PermissionError("Invalid admin token.")
