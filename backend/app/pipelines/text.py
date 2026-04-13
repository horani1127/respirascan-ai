from __future__ import annotations

import re
from typing import Any

from app.schemas.case import ReportPayload

TEXT_PATTERNS = {
    "fever": r"\bfever|febrile\b",
    "cough": r"\bcough|coughing\b",
    "wheeze": r"\bwheeze|wheezing\b",
    "shortness_of_breath": r"\bshortness of breath|dyspnea|dyspnoea\b",
    "chest_pain": r"\bchest pain\b",
    "confusion": r"\bconfusion|confused\b",
    "tb_exposure": r"\btb exposure|tuberculosis contact\b",
    "hemoptysis": r"\bhemoptysis|coughing blood\b",
    "edema": r"\bpulmonary edema|fluid overload\b",
}


class TextPipeline:
    version = "mock-text-v1"

    def analyze(self, report: ReportPayload) -> tuple[list[dict[str, Any]], dict[str, Any]]:
        findings: list[dict[str, Any]] = []
        source_text = report.free_text.strip()
        normalized = source_text.lower()

        for name, pattern in TEXT_PATTERNS.items():
            if re.search(pattern, normalized):
                findings.append(
                    {
                        "entity": name,
                        "category": "symptom",
                        "confidence": 0.76,
                        "value": "present",
                        "rationale": f"Pattern match in clinical text for '{name}'.",
                        "evidence_trace": {"source": "free_text", "pattern": pattern},
                    }
                )

        boolean_fields = {
            "fever": report.fever,
            "wheeze": report.wheeze,
            "sputum": report.sputum,
            "chest_pain": report.chest_pain,
            "confusion": report.confusion,
            "severe_shortness_of_breath": report.severe_shortness_of_breath,
            "travel_exposure": report.travel_exposure,
            "tb_exposure": report.tb_exposure,
        }
        for field_name, value in boolean_fields.items():
            if value is True:
                findings.append(
                    {
                        "entity": field_name,
                        "category": "structured-input",
                        "confidence": 0.9,
                        "value": "true",
                        "rationale": f"Captured from structured intake field '{field_name}'.",
                        "evidence_trace": {"source": "intake-form", "field": field_name},
                    }
                )

        if report.oxygen_saturation is not None:
            findings.append(
                {
                    "entity": "oxygen_saturation",
                    "category": "vital",
                    "confidence": 0.95,
                    "value": str(report.oxygen_saturation),
                    "rationale": "Structured oxygen saturation input.",
                    "evidence_trace": {"source": "intake-form", "field": "oxygen_saturation"},
                }
            )
        if report.cough_duration_days is not None:
            findings.append(
                {
                    "entity": "cough_duration_days",
                    "category": "history",
                    "confidence": 0.88,
                    "value": str(report.cough_duration_days),
                    "rationale": "Structured cough duration input.",
                    "evidence_trace": {"source": "intake-form", "field": "cough_duration_days"},
                }
            )

        extracted = {
            "free_text_length": len(source_text),
            "prior_diagnoses": report.prior_diagnoses,
            "red_flags_present": [
                key
                for key in ("severe_shortness_of_breath", "chest_pain", "confusion")
                if getattr(report, key, None)
            ],
        }
        return findings, extracted
