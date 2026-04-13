from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException, UploadFile, status
from PIL import Image

from app.core.config import settings
from app.core.constants import (
    AUDIO_MIME_TYPES,
    IMAGE_MIME_TYPES,
    MAX_AUDIO_BYTES,
    MAX_IMAGE_BYTES,
    MAX_REPORT_BYTES,
    TEXT_MIME_TYPES,
)


class StorageService:
    limits = {"image": MAX_IMAGE_BYTES, "audio": MAX_AUDIO_BYTES, "report": MAX_REPORT_BYTES}
    allowed_mime_types = {
        "image": IMAGE_MIME_TYPES,
        "audio": AUDIO_MIME_TYPES,
        "report": TEXT_MIME_TYPES,
    }

    @classmethod
    def validate_upload(cls, modality: str, upload: UploadFile, content: bytes) -> None:
        if upload.content_type not in cls.allowed_mime_types[modality]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported {modality} file type: {upload.content_type}",
            )
        if len(content) > cls.limits[modality]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"{modality.capitalize()} file exceeds size limit.",
            )

    @classmethod
    def save_upload(cls, case_id: str, modality: str, upload: UploadFile, content: bytes) -> tuple[str, dict]:
        cls.validate_upload(modality, upload, content)
        suffix = Path(upload.filename or "").suffix or ".bin"
        destination_dir = settings.upload_dir / case_id / modality
        destination_dir.mkdir(parents=True, exist_ok=True)
        destination = destination_dir / f"{uuid4()}{suffix}"
        destination.write_bytes(content)
        details = {"file_extension": suffix.lower()}
        if modality == "image":
            with Image.open(destination) as image:
                details.update({"width": image.width, "height": image.height, "mode": image.mode})
        return str(destination), details
