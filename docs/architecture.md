# RespiraScan AI Architecture

## Overview
RespiraScan AI is split into a `frontend` Next.js application and a `backend` FastAPI service. The frontend handles intake, review, history, and admin configuration. The backend handles uploads, persistence, mocked multimodal inference, fusion scoring, reporting, and audit logging.

## Backend
- `app/api/routes`: modular routers for health, cases, and admin settings.
- `app/models`: SQLAlchemy entities for cases, files, findings, assessments, recommendations, and audit logs.
- `app/services`: orchestration for case CRUD, file storage, admin settings persistence, and analysis.
- `app/pipelines`: swappable mock adapters for image, audio, text, and multimodal fusion. These are the replacement points for real clinical models in Phase 2.
- `app/utils`: serialization and anonymization helpers.

## Frontend
- `app`: App Router pages for home, new assessment, case history, detail pages, and admin settings.
- `components`: reusable UI blocks for disclaimers, upload zones, stepper, risk badges, and assessment displays.
- `lib`: typed API client and formatting helpers.
- `hooks`: polling hook for long-running analysis.
- `tests`: component test plus smoke e2e scaffold.

## Safety Model
- The UI and backend both present the product as screening and clinical decision-support only.
- The fusion engine never emits a confirmed diagnosis.
- Red-flag symptoms escalate urgency to `emergency review advised`.
- Missing modalities increase `insufficient evidence` and uncertainty.
- Each case stores the disclaimer text shown to the user and an audit trail of uploads plus inference events.

## Storage
- SQLite is the default persistence layer for MVP use.
- Uploaded files are stored under `backend/data/uploads`.
- Admin settings are persisted to `backend/data/admin_settings.json`.
- Storage is isolated behind `StorageService` so cloud object storage can replace local disk later.
