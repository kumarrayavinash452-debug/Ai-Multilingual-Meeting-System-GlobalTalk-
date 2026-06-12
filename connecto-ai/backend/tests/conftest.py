"""
Pytest configuration and shared fixtures.

Sets required environment variables before any application module is imported
so that `Settings()` does not fail during test collection.
"""

import os

import pytest
from fastapi.testclient import TestClient
from httpx import AsyncClient, ASGITransport

# ---- Set env vars before importing the app ----
os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://postgres:test@localhost:5432/test")
os.environ.setdefault("SECRET_KEY", "test-secret-key-not-for-production-use")
os.environ.setdefault("DEBUG", "true")


from app.main import create_app  # noqa: E402


@pytest.fixture(scope="session")
def app():
    """Application instance shared across the test session."""
    return create_app()


@pytest.fixture()
def client(app):
    """Synchronous test client (for non-async tests)."""
    with TestClient(app) as c:
        yield c


@pytest.fixture()
async def async_client(app):
    """Async HTTPX client for async test functions."""
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as c:
        yield c
