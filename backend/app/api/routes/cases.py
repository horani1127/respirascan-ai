from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session

from app.db.session import SessionLocal, get_db
from app.schemas.case import (
    AssessmentCaseResponse,
    CaseCreateRequest,
    CaseListResponse,
    ReportPayload,
    ReportResponse,
    UploadedFileResponse,
)
from app.services.analysis import AnalysisService
from app.services.cases import CaseService
from app.utils.serializers import serialize_case

router = APIRouter(prefix="/cases", tags=["cases"])


def _run_analysis_background(case_id: str) -> None:
    db = SessionLocal()
    try:
        AnalysisService().run_case_analysis(db, case_id)
    finally:
        db.close()


@router.post("", response_model=AssessmentCaseResponse, status_code=status.HTTP_201_CREATED)
async def create_case(payload: CaseCreateRequest, db: Session = Depends(get_db)) -> AssessmentCaseResponse:
    case = CaseService.create_case(db, payload)
    return serialize_case(CaseService.get_case(db, case.id))


@router.get("", response_model=CaseListResponse)
async def list_cases(db: Session = Depends(get_db)) -> CaseListResponse:
    items = [serialize_case(item) for item in CaseService.list_cases(db)]
    return CaseListResponse(items=items, total=len(items))


@router.get("/{case_id}", response_model=AssessmentCaseResponse)
async def get_case(case_id: str, db: Session = Depends(get_db)) -> AssessmentCaseResponse:
    return serialize_case(CaseService.get_case(db, case_id))


@router.post("/{case_id}/upload-image", response_model=UploadedFileResponse)
async def upload_image(
    case_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> UploadedFileResponse:
    return await CaseService.add_upload(db, case_id, "image", file)


@router.post("/{case_id}/upload-audio", response_model=UploadedFileResponse)
async def upload_audio(
    case_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
) -> UploadedFileResponse:
    return await CaseService.add_upload(db, case_id, "audio", file)


@router.post("/{case_id}/upload-report", response_model=AssessmentCaseResponse)
async def upload_report(
    case_id: str,
    payload: ReportPayload,
    db: Session = Depends(get_db),
) -> AssessmentCaseResponse:
    case = CaseService.add_report_text(db, case_id, payload)
    return serialize_case(CaseService.get_case(db, case.id))


@router.post("/{case_id}/analyze", response_model=AssessmentCaseResponse)
async def analyze_case(
    case_id: str,
    background_tasks: BackgroundTasks,
    run_in_background: bool = True,
    db: Session = Depends(get_db),
) -> AssessmentCaseResponse:
    case = CaseService.get_case(db, case_id)
    if not case.uploaded_files and not case.report_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one modality or report is required before analysis.",
    )
    case.status = "queued"
    db.commit()
    if run_in_background:
        background_tasks.add_task(_run_analysis_background, case_id)
        return serialize_case(CaseService.get_case(db, case_id))
    analyzed_case = AnalysisService().run_case_analysis(db, case_id)
    return serialize_case(analyzed_case)


@router.get("/{case_id}/report", response_model=ReportResponse)
async def get_case_report(case_id: str, db: Session = Depends(get_db)) -> ReportResponse:
    case = CaseService.get_case(db, case_id)
    if not case.assessments:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Assessment report not available.")
    latest = sorted(case.assessments, key=lambda item: item.created_at)[-1]
    return ReportResponse(
        case_id=case.id,
        generated_at=datetime.utcnow(),
        modalities=sorted({item.modality for item in case.uploaded_files}),
        summary=latest.overall_summary,
        differential_diagnosis=latest.differentials,
        urgency_level=latest.urgency_level,
        recommendations=latest.recommendations,
        limitations=latest.limitations,
        disclaimer=case.disclaimers_shown[-1] if case.disclaimers_shown else "",
    )


@router.get("/{case_id}/report/download", response_class=PlainTextResponse)
async def download_case_report(case_id: str, db: Session = Depends(get_db)) -> PlainTextResponse:
    report = await get_case_report(case_id, db)
    lines = [
        "RespiraScan AI Report",
        f"Case ID: {report.case_id}",
        f"Generated: {report.generated_at.isoformat()}",
        f"Modalities: {', '.join(report.modalities) if report.modalities else 'text-only'}",
        "",
        f"Summary: {report.summary}",
        f"Urgency: {report.urgency_level}",
        "",
        "Differential Diagnosis:",
    ]
    for item in report.differential_diagnosis:
        lines.append(f"- {item.label}: {item.score:.2f} ({item.rationale})")
    lines.extend(["", "Recommendations:"])
    for item in report.recommendations:
        lines.append(f"- [{item.priority}] {item.text}")
    lines.extend(["", "Limitations:"])
    for item in report.limitations:
        lines.append(f"- {item}")
    lines.extend(["", f"Disclaimer: {report.disclaimer}"])
    return PlainTextResponse(
        "\n".join(lines),
        headers={"Content-Disposition": f"attachment; filename={case_id}.txt"},
    )
