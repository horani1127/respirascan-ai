from __future__ import annotations

from pathlib import Path
from typing import Any

from app.models.entities import UploadedFile

SOUND_HINTS = {
    "asthma exacerbation": ["wheeze", "wheezing", "tight"],
    "COPD exacerbation": ["copd", "barrel", "chronic"],
    "bronchitis": ["cough", "productive", "phlegm"],
    "pneumonia": ["wet", "crackle", "crackles"],
}


class AudioPipeline:
    version = "mock-audio-v1"

    def analyze(self, uploaded_files: list[UploadedFile]) -> list[dict[str, Any]]:
        findings: list[dict[str, Any]] = []
        for asset in uploaded_files:
            filename = Path(asset.original_filename).stem.lower()
            sound_type = "unspecified respiratory audio"
            for label, hints in SOUND_HINTS.items():
                for hint in hints:
                    if hint in filename:
                        sound_type = "cough/wheeze cue"
                        findings.append(
                            {
                                "finding_name": label,
                                "confidence": 0.58,
                                "sound_type": sound_type,
                                "transcript_excerpt": None,
                                "rationale": f"Mock audio pipeline matched filename cue '{hint}' in uploaded audio.",
                                "evidence": {"source": "filename-keyword", "keyword": hint, "file_id": asset.id},
                            }
                        )
                        break
                if findings and findings[-1]["evidence"]["file_id"] == asset.id:
                    break
            else:
                findings.append(
                    {
                        "finding_name": "insufficient evidence",
                        "confidence": 0.24,
                        "sound_type": sound_type,
                        "transcript_excerpt": None,
                        "rationale": "No trustworthy respiratory sound cue was extracted by the mock audio classifier.",
                        "evidence": {"source": "mock-fallback", "file_id": asset.id},
                    }
                )
        return findings
