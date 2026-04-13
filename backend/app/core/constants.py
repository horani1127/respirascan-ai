from __future__ import annotations

DEFAULT_DISCLAIMER = (
    "RespiraScan AI is a screening and clinical decision-support assistant only. "
    "It does not confirm a diagnosis, cannot replace clinician judgment, and any "
    "urgent or worsening symptoms require immediate medical review."
)

DEFAULT_LABELS = [
    "pneumonia",
    "tuberculosis",
    "asthma exacerbation",
    "COPD exacerbation",
    "bronchitis",
    "pleural effusion",
    "pulmonary edema",
    "normal / no strong abnormality detected",
    "insufficient evidence",
]

URGENT_RED_FLAGS = [
    "severe shortness of breath",
    "cyanosis",
    "low oxygen saturation",
    "chest pain",
    "confusion",
    "rapid deterioration",
]

IMAGE_MIME_TYPES = {"image/jpeg", "image/png", "image/jpg"}
AUDIO_MIME_TYPES = {
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/mp4",
    "audio/x-m4a",
    "audio/ogg",
}
TEXT_MIME_TYPES = {
    "text/plain",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
}

MAX_IMAGE_BYTES = 10 * 1024 * 1024
MAX_AUDIO_BYTES = 20 * 1024 * 1024
MAX_REPORT_BYTES = 8 * 1024 * 1024
