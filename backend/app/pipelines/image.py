from __future__ import annotations

from pathlib import Path
from typing import Any

from app.models.entities import UploadedFile

LABEL_HINTS = {
    "pneumonia": ["pneumonia", "opacity", "consolidation", "infiltrate"],
    "tuberculosis": ["tb", "tuberculosis", "cavitary", "apical"],
    "pleural effusion": ["effusion", "fluid", "blunting"],
    "pulmonary edema": ["edema", "oedema", "batwing", "vascular"],
    "normal / no strong abnormality detected": ["normal", "clear", "baseline"],
}


class ImagePipeline:
    version = "mock-image-v1"

    def analyze(self, uploaded_files: list[UploadedFile]) -> list[dict[str, Any]]:
        findings: list[dict[str, Any]] = []
        for asset in uploaded_files:
            filename = Path(asset.original_filename).stem.lower()
            width = asset.details.get("width")
            height = asset.details.get("height")
            resolution_note = f"Input image resolution {width}x{height}." if width and height else "Resolution unavailable."
            matched = False
            for label, hints in LABEL_HINTS.items():
                for hint in hints:
                    if hint in filename:
                        findings.append(
                            {
                                "finding_name": label,
                                "confidence": 0.62,
                                "severity": "moderate",
                                "rationale": f"Mock image pipeline detected a filename cue for '{hint}'. {resolution_note}",
                                "saliency_hint": {"type": "placeholder-box", "region": "center-lung-field"},
                                "evidence": {"source": "filename-keyword", "keyword": hint, "file_id": asset.id},
                            }
                        )
                        matched = True
                        break
                if matched:
                    break
            if not matched:
                findings.append(
                    {
                        "finding_name": "insufficient evidence",
                        "confidence": 0.26,
                        "severity": "low",
                        "rationale": (
                            "No traceable radiographic cue was available to the mock image pipeline. "
                            f"{resolution_note} Real image inference can replace this adapter later."
                        ),
                        "saliency_hint": {"type": "placeholder-box", "region": "full-image"},
                        "evidence": {"source": "mock-fallback", "file_id": asset.id},
                    }
                )
        return findings
