from __future__ import annotations

from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.schemas.case import CaseCreateRequest, ReportPayload
from app.services.analysis import AnalysisService
from app.services.cases import CaseService


def main() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        case = CaseService.create_case(
            db,
            CaseCreateRequest(
                patient_alias="Demo-Patient-001",
                anonymized=True,
                age=47,
                sex="female",
                smoking_history="never",
            ),
        )
        CaseService.add_report_text(
            db,
            case.id,
            ReportPayload(
                free_text="Persistent cough and fever for five days with wheezing and fatigue.",
                fever=True,
                cough_duration_days=5,
                wheeze=True,
                oxygen_saturation=94,
                prior_diagnoses=["asthma"],
            ),
        )
        AnalysisService().run_case_analysis(db, case.id)
        print(f"Seeded demo case {case.id}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
