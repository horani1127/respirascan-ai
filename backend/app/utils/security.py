from __future__ import annotations

from base64 import urlsafe_b64encode


def mask_identifier(patient_alias: str, anonymized: bool) -> str:
    if not anonymized:
        return patient_alias
    encoded = urlsafe_b64encode(patient_alias.encode("utf-8")).decode("utf-8")
    return f"anon-{encoded[:10]}"
