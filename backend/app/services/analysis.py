from __future__ import annotations

from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.models.entities import (
    AssessmentCase,
    AudioFinding,
    DifferentialDiagnosis,
    ImageFinding,
    MultimodalAssessment,
    Recommendation,
    TextFinding,
)
from app.pipelines.audio import AudioPipeline
from app.pipelines.fusion import FusionEngine
from app.pipelines.image import ImagePipeline
from app.pipelines.text import TextPipeline
from app.schemas.case import ReportPayload
from app.services.admin_settings import AdminSettingsService
from app.services.cases import CaseService


class AnalysisService:
    def __init__(self) -> None:
        self.image_pipeline = ImagePipeline()
        self.audio_pipeline = AudioPipeline()
        self.text_pipeline = TextPipeline()
        self.fusion_engine = FusionEngine()

    def run_case_analysis(self, db: Session, case_id: str) -> AssessmentCase:
        case = CaseService.get_case(db, case_id)
        case.status = "processing"
        CaseService.log(db, case.id, "analyze", "started", {})
        db.flush()
        db.commit()

        self._clear_previous_outputs(db, case)

        image_assets = [item for item in case.uploaded_files if item.modality == "image"]
        audio_assets = [item for item in case.uploaded_files if item.modality == "audio"]
        report_payload = ReportPayload.model_validate(case.structured_inputs or {"free_text": case.report_text or ""})

        image_results = self.image_pipeline.analyze(image_assets)
        audio_results = self.audio_pipeline.analyze(audio_assets)
        text_results, text_summary = self.text_pipeline.analyze(report_payload)
        settings_payload = AdminSettingsService.load()
        fused = self.fusion_engine.combine(
            image_findings=image_results,
            audio_findings=audio_results,
            text_findings=text_results,
            enabled_labels=settings_payload.disease_labels,
        )

        for result in image_results:
            db.add(ImageFinding(case_id=case.id, **result))
        for result in audio_results:
            db.add(AudioFinding(case_id=case.id, **result))
        for result in text_results:
            db.add(TextFinding(case_id=case.id, **result))

        assessment = MultimodalAssessment(
            case_id=case.id,
            **{
                key: fused[key]
                for key in (
                    "status",
                    "urgency_level",
                    "confidence_band",
                    "overall_summary",
                    "limitations",
                    "uncertainty_flags",
                    "modality_contributions",
                    "calibrated_scores",
                    "feature_importance",
                    "evidence_traces",
                )
            },
        )
        db.add(assessment)
        db.flush()
        for item in fused["differentials"]:
            db.add(DifferentialDiagnosis(assessment_id=assessment.id, **item))
        for item in fused["recommendations"]:
            db.add(Recommendation(assessment_id=assessment.id, **item))

        case.status = "completed"
        case.triage_priority = assessment.urgency_level
        case.model_versions = {
            "image_pipeline": self.image_pipeline.version,
            "audio_pipeline": self.audio_pipeline.version,
            "text_pipeline": self.text_pipeline.version,
            "fusion_engine": self.fusion_engine.version,
        }
        case.structured_inputs = {**(case.structured_inputs or {}), "_text_summary": text_summary}
        CaseService.log(db, case.id, "analyze", "completed", {"urgency_level": assessment.urgency_level})
        db.commit()
        db.refresh(case)
        return CaseService.get_case(db, case_id)

    @staticmethod
    def _clear_previous_outputs(db: Session, case: AssessmentCase) -> None:
        db.execute(delete(ImageFinding).where(ImageFinding.case_id == case.id))
        db.execute(delete(AudioFinding).where(AudioFinding.case_id == case.id))
        db.execute(delete(TextFinding).where(TextFinding.case_id == case.id))
        for assessment in list(case.assessments):
            db.execute(delete(DifferentialDiagnosis).where(DifferentialDiagnosis.assessment_id == assessment.id))
            db.execute(delete(Recommendation).where(Recommendation.assessment_id == assessment.id))
        db.execute(delete(MultimodalAssessment).where(MultimodalAssessment.case_id == case.id))
        db.flush()
