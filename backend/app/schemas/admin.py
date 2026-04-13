from __future__ import annotations

from pydantic import BaseModel, Field

from app.core.constants import DEFAULT_DISCLAIMER, DEFAULT_LABELS


class AdminSettingsResponse(BaseModel):
    enabled_modalities: list[str] = Field(default_factory=lambda: ["image", "audio", "text"])
    disease_labels: list[str] = Field(default_factory=lambda: DEFAULT_LABELS.copy())
    disclaimer_text: str = DEFAULT_DISCLAIMER
    clinic_branding: str = "RespiraScan AI"
    triage_thresholds: dict[str, float] = Field(
        default_factory=lambda: {"moderate": 0.45, "high": 0.65, "emergency": 0.85}
    )


class AdminSettingsUpdate(BaseModel):
    enabled_modalities: list[str] | None = None
    disease_labels: list[str] | None = None
    disclaimer_text: str | None = None
    clinic_branding: str | None = None
    triage_thresholds: dict[str, float] | None = None
