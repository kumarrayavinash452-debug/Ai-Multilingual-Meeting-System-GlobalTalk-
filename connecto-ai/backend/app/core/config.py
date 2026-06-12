"""
Application settings loaded from environment variables.

Required variables (application will not start if missing):
  - DATABASE_URL
  - SECRET_KEY
"""

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=True,
    )

    # ---- Application ----
    APP_NAME: str = "Connecto AI"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    # ---- Database (required) ----
    DATABASE_URL: str

    # ---- Security (required) ----
    SECRET_KEY: str

    # ---- CORS ----
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000"]

    @field_validator("DATABASE_URL")
    @classmethod
    def validate_database_url(cls, v: str) -> str:
        if not v.startswith(("postgresql", "sqlite")):
            raise ValueError("DATABASE_URL must be a PostgreSQL or SQLite connection string")
        return v

    @field_validator("SECRET_KEY")
    @classmethod
    def validate_secret_key(cls, v: str) -> str:
        if v in ("changeme", "changeme_generate_a_real_secret", ""):
            raise ValueError("SECRET_KEY must be set to a real secret — do not use the example value")
        return v


settings = Settings()  # type: ignore[call-arg]  # env vars supply required fields
