from __future__ import annotations

from datetime import datetime
from typing import Any
from uuid import uuid4

from sqlalchemy import JSON, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def make_uuid() -> str:
    return str(uuid4())


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
    )


class User(TimestampMixin, Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    full_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    role: Mapped[str] = mapped_column(String(50), default="viewer")


class AssessmentCase(TimestampMixin, Base):
    __tablename__ = "assessment_cases"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    patient_alias: Mapped[str] = mapped_column(String(120), index=True)
    anonymized: Mapped[bool] = mapped_column(default=True)
    status: Mapped[str] = mapped_column(String(40), default="draft")
    triage_priority: Mapped[str | None] = mapped_column(String(40), nullable=True)
    age: Mapped[int | None] = mapped_column(Integer, nullable=True)
    sex: Mapped[str | None] = mapped_column(String(30), nullable=True)
    smoking_history: Mapped[str | None] = mapped_column(String(255), nullable=True)
    report_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    structured_inputs: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)
    disclaimers_shown: Mapped[list[str]] = mapped_column(JSON, default=list)
    enabled_modalities: Mapped[list[str]] = mapped_column(JSON, default=list)
    model_versions: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)

    uploaded_files: Mapped[list["UploadedFile"]] = relationship(back_populates="case", cascade="all, delete-orphan")
    image_findings: Mapped[list["ImageFinding"]] = relationship(back_populates="case", cascade="all, delete-orphan")
    audio_findings: Mapped[list["AudioFinding"]] = relationship(back_populates="case", cascade="all, delete-orphan")
    text_findings: Mapped[list["TextFinding"]] = relationship(back_populates="case", cascade="all, delete-orphan")
    assessments: Mapped[list["MultimodalAssessment"]] = relationship(back_populates="case", cascade="all, delete-orphan")
    audit_logs: Mapped[list["AuditLog"]] = relationship(back_populates="case", cascade="all, delete-orphan")


class UploadedFile(TimestampMixin, Base):
    __tablename__ = "uploaded_files"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    case_id: Mapped[str] = mapped_column(ForeignKey("assessment_cases.id"), index=True)
    modality: Mapped[str] = mapped_column(String(30), index=True)
    original_filename: Mapped[str] = mapped_column(String(255))
    stored_path: Mapped[str] = mapped_column(String(500))
    mime_type: Mapped[str] = mapped_column(String(120))
    size_bytes: Mapped[int] = mapped_column(Integer)
    duration_seconds: Mapped[float | None] = mapped_column(Float, nullable=True)
    details: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)

    case: Mapped["AssessmentCase"] = relationship(back_populates="uploaded_files")


class ImageFinding(TimestampMixin, Base):
    __tablename__ = "image_findings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    case_id: Mapped[str] = mapped_column(ForeignKey("assessment_cases.id"), index=True)
    finding_name: Mapped[str] = mapped_column(String(255))
    confidence: Mapped[float] = mapped_column(Float)
    severity: Mapped[str] = mapped_column(String(50), default="low")
    rationale: Mapped[str] = mapped_column(Text)
    saliency_hint: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)
    evidence: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)

    case: Mapped["AssessmentCase"] = relationship(back_populates="image_findings")


class AudioFinding(TimestampMixin, Base):
    __tablename__ = "audio_findings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    case_id: Mapped[str] = mapped_column(ForeignKey("assessment_cases.id"), index=True)
    finding_name: Mapped[str] = mapped_column(String(255))
    confidence: Mapped[float] = mapped_column(Float)
    sound_type: Mapped[str | None] = mapped_column(String(80), nullable=True)
    transcript_excerpt: Mapped[str | None] = mapped_column(Text, nullable=True)
    rationale: Mapped[str] = mapped_column(Text)
    evidence: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)

    case: Mapped["AssessmentCase"] = relationship(back_populates="audio_findings")


class TextFinding(TimestampMixin, Base):
    __tablename__ = "text_findings"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    case_id: Mapped[str] = mapped_column(ForeignKey("assessment_cases.id"), index=True)
    entity: Mapped[str] = mapped_column(String(255))
    category: Mapped[str] = mapped_column(String(80))
    confidence: Mapped[float] = mapped_column(Float)
    value: Mapped[str] = mapped_column(Text)
    rationale: Mapped[str] = mapped_column(Text)
    evidence_trace: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)

    case: Mapped["AssessmentCase"] = relationship(back_populates="text_findings")


class MultimodalAssessment(TimestampMixin, Base):
    __tablename__ = "multimodal_assessments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    case_id: Mapped[str] = mapped_column(ForeignKey("assessment_cases.id"), index=True)
    status: Mapped[str] = mapped_column(String(40), default="completed")
    urgency_level: Mapped[str] = mapped_column(String(50), default="low")
    confidence_band: Mapped[str] = mapped_column(String(60), default="low evidence")
    overall_summary: Mapped[str] = mapped_column(Text)
    limitations: Mapped[list[str]] = mapped_column(JSON, default=list)
    uncertainty_flags: Mapped[list[str]] = mapped_column(JSON, default=list)
    modality_contributions: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)
    calibrated_scores: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)
    feature_importance: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list)
    evidence_traces: Mapped[list[dict[str, Any]]] = mapped_column(JSON, default=list)

    case: Mapped["AssessmentCase"] = relationship(back_populates="assessments")
    differentials: Mapped[list["DifferentialDiagnosis"]] = relationship(
        back_populates="assessment",
        cascade="all, delete-orphan",
    )
    recommendations: Mapped[list["Recommendation"]] = relationship(
        back_populates="assessment",
        cascade="all, delete-orphan",
    )


class DifferentialDiagnosis(TimestampMixin, Base):
    __tablename__ = "differential_diagnoses"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    assessment_id: Mapped[str] = mapped_column(ForeignKey("multimodal_assessments.id"), index=True)
    label: Mapped[str] = mapped_column(String(255))
    score: Mapped[float] = mapped_column(Float)
    rank: Mapped[int] = mapped_column(Integer)
    rationale: Mapped[str] = mapped_column(Text)
    supporting_signals: Mapped[list[str]] = mapped_column(JSON, default=list)

    assessment: Mapped["MultimodalAssessment"] = relationship(back_populates="differentials")


class Recommendation(TimestampMixin, Base):
    __tablename__ = "recommendations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    assessment_id: Mapped[str] = mapped_column(ForeignKey("multimodal_assessments.id"), index=True)
    category: Mapped[str] = mapped_column(String(80))
    priority: Mapped[str] = mapped_column(String(50))
    text: Mapped[str] = mapped_column(Text)

    assessment: Mapped["MultimodalAssessment"] = relationship(back_populates="recommendations")


class AuditLog(TimestampMixin, Base):
    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=make_uuid)
    case_id: Mapped[str] = mapped_column(ForeignKey("assessment_cases.id"), index=True)
    actor: Mapped[str] = mapped_column(String(120), default="system")
    action: Mapped[str] = mapped_column(String(120))
    status: Mapped[str] = mapped_column(String(50))
    payload: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict)

    case: Mapped["AssessmentCase"] = relationship(back_populates="audit_logs")
