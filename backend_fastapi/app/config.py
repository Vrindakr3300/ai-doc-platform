from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "AI-Assisted Document Authoring & Generation Platform"
    backend_cors_origins: str = "*"

    database_url: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/ai_docs"

    jwt_secret_key: str = "change-me"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expires_minutes: int = 60 * 24

    ai_provider: str = "openai"  # or gemini
    openai_api_key: str | None = None
    gemini_api_key: str | None = None
    ai_model: str = "gpt-4o-mini"

    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache
def get_settings() -> Settings:
    return Settings()


