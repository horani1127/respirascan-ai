from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field

from app.core.constants import DEFAULT_DISCLAIMER


class CaseCreateRequest(BaseModel):
    patient_alias: str
    anonymized: bool = True
    age: int | None = None
    sex: str | None = None
    smoking_history: str | None = None
    disclaimers_shown: list[str] = Field(default_factory=lambda: [DEFAULT_DISCLAIMER])


class ReportPayload(BaseModel):
    free_text: str = ""
    age: int | None = None
    sex: str | None = None
    smoking_history: str | None = None
    fever: bool | None = None
    cough_duration_days: int | None = None
    wheeze: bool | None = None
    sputum: bool | None = None
    oxygen_saturation: float | None = None
    chest_pain: bool | None = None
    confusion: bool | None = None
    severe_shortness_of_breath: bool | None = None
    travel_exposure: bool | None = None
    tb_exposure: bool | None = None
    prior_diagnoses: list[str] = Field(default_factory=list)


class UploadedFileResponse(BaseModel):
    id: str
    modality: str
    original_filename: str
    mime_type: str
    size_bytes: int
    duration_seconds: float | None = None
    details: dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}


class FindingResponse(BaseModel):
    id: str
    name: str
    confidence: float
    severity: str | None = None
    rationale: str
    metadata: dict[str, Any] = Field(default_factory=dict)


class TextFindingResponse(BaseModel):
    id: str
    entity: str
    category: str
    confidence: float
    value: str
    rationale: str
    evidence_trace: dict[str, Any] = Field(default_factory=dict)

    model_config = {"from_attributes": True}


class DifferentialDiagnosisResponse(BaseModel):
    label: str
    score: float
    rank: int
    rationale: str
    supporting_signals: list[str]

    model_config = {"from_attributes": True}


class RecommendationResponse(BaseModel):
    category: str
    priority: str
    text: str

    model_config = {"from_attributes": True}


class AssessmentResponse(BaseModel):
    id: str
    status: str
    urgency_level: str
    confidence_band: str
    overall_summary: str
    limitations: list[str]
    uncertainty_flags: list[str]
    modality_contributions: dict[str, Any]
    calibrated_scores: dict[str, Any]
    feature_importance: list[dict[str, Any]]
    evidence_traces: list[dict[str, Any]]
    differentials: list[DifferentialDiagnosisResponse]
    recommendations: list[RecommendationResponse]

    model_config = {"from_attributes": True}


class AuditLogResponse(BaseModel):
    actor: str
    action: str
    status: str
    payload: dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}


class AssessmentCaseResponse(BaseModel):
    id: str
    patient_alias: str
    anonymized: bool
    status: str
    triage_priority: str | None = None
    age: int | None = None
    sex: str | None = None
    smoking_history: str | None = None
    report_text: str | None = None
    structured_inputs: dict[str, Any]
    disclaimers_shown: list[str]
    enabled_modalities: list[str]
    model_versions: dict[str, Any]
    uploaded_files: list[UploadedFileResponse]
    image_findings: list[FindingResponse]
    audio_findings: list[FindingResponse]
    text_findings: list[TextFindingResponse]
    latest_assessment: AssessmentResponse | None = None
    audit_logs: list[AuditLogResponse]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CaseListResponse(BaseModel):
    items: list[AssessmentCaseResponse]
    total: int


class ReportResponse(BaseModel):
    case_id: str
    generated_at: datetime
    modalities: list[str]
    summary: str
    differential_diagnosis: list[DifferentialDiagnosisResponse]
    urgency_level: str
    recommendations: list[RecommendationResponse]
    limitations: list[str]
    disclaimer: str


class HealthResponse(BaseModel):
    status: str
    app_name: str
    database: str
