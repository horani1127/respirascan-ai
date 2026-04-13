from __future__ import annotations

from app.models.entities import AssessmentCase
from app.schemas.case import AssessmentCaseResponse, AssessmentResponse, FindingResponse


def serialize_case(case: AssessmentCase) -> AssessmentCaseResponse:
    latest = None
    if case.assessments:
        latest_entity = sorted(case.assessments, key=lambda item: item.created_at)[-1]
        latest = AssessmentResponse.model_validate(latest_entity)
    return AssessmentCaseResponse(
        id=case.id,
        patient_alias=case.patient_alias,
        anonymized=case.anonymized,
        status=case.status,
        triage_priority=case.triage_priority,
        age=case.age,
        sex=case.sex,
        smoking_history=case.smoking_history,
        report_text=case.report_text,
        structured_inputs=case.structured_inputs or {},
        disclaimers_shown=case.disclaimers_shown or [],
        enabled_modalities=case.enabled_modalities or [],
        model_versions=case.model_versions or {},
        uploaded_files=case.uploaded_files,
        image_findings=[
            FindingResponse(
                id=item.id,
                name=item.finding_name,
                confidence=item.confidence,
                severity=item.severity,
                rationale=item.rationale,
                metadata={"saliency_hint": item.saliency_hint, "evidence": item.evidence},
            )
            for item in case.image_findings
        ],
        audio_findings=[
            FindingResponse(
                id=item.id,
                name=item.finding_name,
                confidence=item.confidence,
                severity=item.sound_type,
                rationale=item.rationale,
                metadata={"transcript_excerpt": item.transcript_excerpt, "evidence": item.evidence},
            )
            for item in case.audio_findings
        ],
        text_findings=case.text_findings,
        latest_assessment=latest,
        audit_logs=sorted(case.audit_logs, key=lambda item: item.created_at, reverse=True),
        created_at=case.created_at,
        updated_at=case.updated_at,
    )
