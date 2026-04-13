from __future__ import annotations

from pathlib import Path
import sys

from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

WORKSPACE_ROOT = Path(__file__).resolve().parents[4]
APP_ROOT = Path(__file__).resolve().parents[3]
if str(WORKSPACE_ROOT) not in sys.path:
    sys.path.insert(0, str(WORKSPACE_ROOT))

from simplat4m.config.env.load_python_env import load_simplat4m_env

load_simplat4m_env(APP_ROOT, "respirascan-ai.app.env")


class Settings(BaseSettings):
    app_name: str = Field(default="RespiraScan AI Backend", validation_alias=AliasChoices("RESPIRASCAN_APP_NAME", "APP_DISPLAY_NAME"))
    api_prefix: str = "/api"
    debug: bool = False
    environment: str = Field(default="development", validation_alias=AliasChoices("RESPIRASCAN_ENVIRONMENT", "NODE_ENV"))
    database_url: str = Field(default="sqlite:///./data/respirascan.db", validation_alias=AliasChoices("RESPIRASCAN_DATABASE_URL", "DATABASE_URL"))
    upload_dir: Path = Path("./data/uploads")
    report_dir: Path = Path("./data/reports")
    admin_token: str = "respira-admin-token"
    clinic_branding: str = "RespiraScan AI"
    allow_anonymized_mode: bool = True
    encryption_key: str = Field(default="change-me-for-production")
    frontend_origin: str = Field(default="http://localhost:3000", validation_alias=AliasChoices("RESPIRASCAN_FRONTEND_ORIGIN", "CLIENT_ORIGIN"))

    model_config = SettingsConfigDict(
        case_sensitive=False,
        extra="ignore",
    )


settings = Settings()
