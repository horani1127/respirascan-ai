# RespiraScan AI

RespiraScan AI is a production-style MVP for respiratory screening and clinical decision-support. It accepts chest X-rays, respiratory audio, and clinical text, then returns ranked possible respiratory conditions, urgency guidance, supporting evidence, uncertainty notes, recommendations, and an audit trail.

## Safety Positioning
- This app is not a diagnostic tool.
- It never returns a confirmed diagnosis.
- It explicitly advises licensed clinician review.
- It escalates severe shortness of breath, chest pain, confusion, low oxygen, cyanosis, or rapid deterioration.

## Folder Structure
```text
respirascan-ai/
  frontend/
    app/
    components/
    hooks/
    lib/
    tests/
    types/
  backend/
    app/
      api/routes/
      core/
      db/
      models/
      pipelines/
      schemas/
      services/
      utils/
    scripts/
    tests/
  docs/
  infra/
```

## Architecture Decisions
- `Next.js App Router + TypeScript + Tailwind` keeps the frontend fast to iterate while supporting a modern dashboard-style UI.
- `FastAPI + Pydantic + SQLAlchemy` provides typed APIs, modular routing, and straightforward persistence for MVP use.
- The model-facing logic is isolated behind `ImagePipeline`, `AudioPipeline`, `TextPipeline`, and `FusionEngine` so real inference services can replace mocks without breaking API contracts.
- Upload handling is abstracted through `StorageService` so local disk can be swapped for cloud object storage later.
- Admin settings are protected by a simple token-based header to keep the MVP operational without building a full identity stack yet.

## MVP Features
- Landing page with strong disclaimer and new assessment CTA.
- Multi-step assessment wizard with drag-and-drop image and audio upload plus clinical text intake.
- Background case analysis with polling-ready status flow.
- Assessment output page with differential diagnosis, urgency, explanations, limitations, recommendations, and audit trail.
- Case history dashboard with filtering.
- Admin settings page for modalities, labels, disclaimer text, thresholds, and branding.
- Downloadable text report.
- Mocked multimodal inference with traceable rule outputs.

## Backend Setup
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy ..\.env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

## Frontend Setup
```bash
cd frontend
npm install
copy ..\.env.example .env.local
npm run dev
```

Frontend runs on `http://127.0.0.1:3000` and expects the backend at `http://127.0.0.1:8000/api`.

## Seed Demo Data
```bash
cd backend
.venv\Scripts\python scripts/seed_demo.py
```

## Tests
Backend:
```bash
cd backend
.venv\Scripts\python -m pytest
```

Frontend component tests:
```bash
cd frontend
npm test
```

Frontend production build:
```bash
cd frontend
npm run build
```

Playwright smoke test scaffold:
```bash
cd frontend
npx playwright install
npm run test:e2e
```

## Example Endpoints
- `POST /api/cases`
- `POST /api/cases/{id}/upload-image`
- `POST /api/cases/{id}/upload-audio`
- `POST /api/cases/{id}/upload-report`
- `POST /api/cases/{id}/analyze`
- `GET /api/cases`
- `GET /api/cases/{id}`
- `GET /api/cases/{id}/report`
- `GET /api/health`

See [docs/api-examples.md](/C:/Users/horan/Business%20Insights/respirascan-ai/docs/api-examples.md) and [docs/architecture.md](/C:/Users/horan/Business%20Insights/respirascan-ai/docs/architecture.md) for more detail.
