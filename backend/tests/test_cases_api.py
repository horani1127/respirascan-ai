from __future__ import annotations

from io import BytesIO

from PIL import Image


def _make_png() -> bytes:
    image = Image.new("RGB", (128, 128), color=(240, 240, 240))
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


def test_case_flow(client):
    create_response = client.post(
        "/api/cases",
        json={"patient_alias": "CASE-101", "anonymized": True, "age": 62, "sex": "male"},
    )
    assert create_response.status_code == 201
    case_id = create_response.json()["id"]

    image_response = client.post(
        f"/api/cases/{case_id}/upload-image",
        files={"file": ("opacity-case.png", _make_png(), "image/png")},
    )
    assert image_response.status_code == 200

    report_response = client.post(
        f"/api/cases/{case_id}/upload-report",
        json={
            "free_text": "Fever, persistent cough, and wheeze for 4 days.",
            "fever": True,
            "wheeze": True,
            "cough_duration_days": 4,
            "oxygen_saturation": 93,
        },
    )
    assert report_response.status_code == 200

    analyze_response = client.post(f"/api/cases/{case_id}/analyze?run_in_background=false")
    assert analyze_response.status_code == 200

    case_response = client.get(f"/api/cases/{case_id}")
    assert case_response.status_code == 200
    payload = case_response.json()
    assert payload["status"] == "completed"
    assert payload["latest_assessment"]["differentials"][0]["label"] in {
        "pneumonia",
        "asthma exacerbation",
        "COPD exacerbation",
    }

    report = client.get(f"/api/cases/{case_id}/report")
    assert report.status_code == 200
    assert report.json()["urgency_level"] in {"low", "moderate", "high", "emergency review advised"}
