from __future__ import annotations

from fastapi import HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.entities import (
    AssessmentCase,
    AuditLog,
    MultimodalAssessment,
    Recommendation,
    DifferentialDiagnosis,
    UploadedFile as UploadedFileEntity,
)
from app.schemas.case import CaseCreateRequest, ReportPayload
from app.services.storage import StorageService
from app.utils.security import mask_identifier


class CaseService:
    @staticmethod
    def create_case(db: Session, payload: CaseCreateRequest) -> AssessmentCase:
        case = AssessmentCase(
            patient_alias=mask_identifier(payload.patient_alias, payload.anonymized),
            anonymized=payload.anonymized,
            status="draft",
            age=payload.age,
            sex=payload.sex,
            smoking_history=payload.smoking_history,
            disclaimers_shown=payload.disclaimers_shown,
            enabled_modalities=["image", "audio", "text"],
            model_versions={},
        )
        db.add(case)
        db.flush()
        CaseService.log(db, case.id, "create-case", "success", {"patient_alias": case.patient_alias})
        db.commit()
        db.refresh(case)
        return case

    @staticmethod
    def _case_options():
        return (
            joinedload(AssessmentCase.uploaded_files),
            joinedload(AssessmentCase.image_findings),
            joinedload(AssessmentCase.audio_findings),
            joinedload(AssessmentCase.text_findings),
            joinedload(AssessmentCase.assessments).joinedload(MultimodalAssessment.differentials),
            joinedload(AssessmentCase.assessments).joinedload(MultimodalAssessment.recommendations),
            joinedload(AssessmentCase.audit_logs),
        )

    @staticmethod
    def get_case(db: Session, case_id: str) -> AssessmentCase:
        stmt = select(AssessmentCase).where(AssessmentCase.id == case_id).options(*CaseService._case_options())
        case = db.scalars(stmt).unique().first()
        if not case:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Case not found.")
        return case

    @staticmethod
    def list_cases(db: Session) -> list[AssessmentCase]:
        stmt = select(AssessmentCase).order_by(AssessmentCase.updated_at.desc()).options(*CaseService._case_options())
        return list(db.scalars(stmt).unique())

    @staticmethod
    async def add_upload(db: Session, case_id: str, modality: str, upload: UploadFile) -> UploadedFileEntity:
        case = CaseService.get_case(db, case_id)
        content = await upload.read()
        stored_path, details = StorageService.save_upload(case_id, modality, upload, content)
        entity = UploadedFileEntity(
            case_id=case.id,
            modality=modality,
            original_filename=upload.filename or f"{modality}.bin",
            stored_path=stored_path,
            mime_type=upload.content_type or "application/octet-stream",
            size_bytes=len(content),
            duration_seconds=None,
            details=details,
        )
        db.add(entity)
        case.status = "collecting-inputs"
        db.flush()
        CaseService.log(db, case.id, f"upload-{modality}", "success", {"filename": entity.original_filename})
        db.commit()
        db.refresh(entity)
        return entity

    @staticmethod
    def add_report_text(db: Session, case_id: str, payload: ReportPayload) -> AssessmentCase:
        case = CaseService.get_case(db, case_id)
        case.report_text = payload.free_text
        case.age = payload.age or case.age
        case.sex = payload.sex or case.sex
        case.smoking_history = payload.smoking_history or case.smoking_history
        case.structured_inputs = payload.model_dump()
        case.status = "ready-for-review"
        db.flush()
        CaseService.log(db, case.id, "upload-report", "success", {"text_length": len(payload.free_text)})
        db.commit()
        db.refresh(case)
        return case

    @staticmethod
    def log(db: Session, case_id: str, action: str, status_value: str, payload: dict) -> None:
        db.add(AuditLog(case_id=case_id, action=action, status=status_value, payload=payload))
