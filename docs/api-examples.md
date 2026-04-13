# API Examples

Base URL: `http://127.0.0.1:8000/api`

## Create a Case
```bash
curl -X POST http://127.0.0.1:8000/api/cases ^
  -H "Content-Type: application/json" ^
  -d "{\"patient_alias\":\"CASE-001\",\"anonymized\":true,\"age\":58,\"sex\":\"male\"}"
```

## Upload a Chest X-ray
```bash
curl -X POST http://127.0.0.1:8000/api/cases/{case_id}/upload-image ^
  -F "file=@sample-opacity.png"
```

## Upload Respiratory Audio
```bash
curl -X POST http://127.0.0.1:8000/api/cases/{case_id}/upload-audio ^
  -F "file=@wheeze-sample.wav"
```

## Upload Clinical Text
```bash
curl -X POST http://127.0.0.1:8000/api/cases/{case_id}/upload-report ^
  -H "Content-Type: application/json" ^
  -d "{\"free_text\":\"Fever, cough, and wheeze for four days.\",\"fever\":true,\"wheeze\":true,\"oxygen_saturation\":93}"
```

## Run Analysis
```bash
curl -X POST http://127.0.0.1:8000/api/cases/{case_id}/analyze
```

## Fetch the Case
```bash
curl http://127.0.0.1:8000/api/cases/{case_id}
```

## Download the Report
```bash
curl http://127.0.0.1:8000/api/cases/{case_id}/report/download --output report.txt
```

## Admin Settings
```bash
curl http://127.0.0.1:8000/api/admin/settings ^
  -H "X-Admin-Token: respira-admin-token"
```
