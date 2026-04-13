from __future__ import annotations


def test_invalid_image_type_rejected(client):
    create_response = client.post("/api/cases", json={"patient_alias": "CASE-201", "anonymized": True})
    case_id = create_response.json()["id"]
    response = client.post(
        f"/api/cases/{case_id}/upload-image",
        files={"file": ("bad.txt", b"not-an-image", "text/plain")},
    )
    assert response.status_code == 400
    assert "Unsupported image file type" in response.json()["detail"]
