from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """All settings come from environment variables (or api/.env). See .env.example."""

    model_config = SettingsConfigDict(env_file=Path(__file__).resolve().parent.parent / ".env", env_file_encoding="utf-8-sig", extra="ignore")

    # postgresql+psycopg://user:password@host:5432/lpone
    database_url: str = "postgresql+psycopg://lpone:lpone@localhost:5432/lpone"

    # owner dashboard login
    admin_password: str = ""
    secret_key: str = ""  # long random string; signs dashboard login tokens
    token_hours: int = 12

    # websites allowed to call the API from the browser (comma separated)
    cors_origins: str = "http://localhost:3000"

    # new-lead emails (optional: leave smtp_host empty to switch off)
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    notify_emails: str = ""  # comma separated
    dashboard_url: str = "http://localhost:3000/admin/"

    # public form: max submissions per visitor IP per 10 minutes
    leads_per_ip: int = 8

    # website chat assistant (Claude). Leave the key empty to switch the chat off.
    anthropic_api_key: str = ""
    chat_model: str = "claude-opus-5-5"
    chat_messages_per_ip: int = 30  # per 10 minutes

    @field_validator("database_url")
    @classmethod
    def _driver(cls, v: str) -> str:
        # hosts like Render hand out postgres:// or postgresql:// URLs; use the psycopg 3 driver
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                return "postgresql+psycopg://" + v[len(prefix):]
        return v

    @property
    def cors_list(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_origins.split(",") if o.strip()]

    @property
    def notify_list(self) -> list[str]:
        return [e.strip() for e in self.notify_emails.split(",") if e.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
