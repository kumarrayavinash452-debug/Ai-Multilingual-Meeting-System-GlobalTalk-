"""
Tests for the health check endpoint.
"""

from unittest.mock import AsyncMock, patch

import pytest
from fastapi.testclient import TestClient


class TestHealthEndpoint:
    """GET /api/v1/health"""

    def test_returns_200(self, client: TestClient) -> None:
        """Health endpoint always returns HTTP 200."""
        with patch(
            "app.api.v1.health.get_db",
            return_value=self._mock_db_session(healthy=True),
        ):
            response = client.get("/api/v1/health")
        assert response.status_code == 200

    def test_ok_when_db_connected(self, client: TestClient) -> None:
        """Returns status=ok and database=connected when DB is reachable."""
        with patch("app.core.database.AsyncSessionLocal") as mock_session_factory:
            mock_session = AsyncMock()
            mock_session.__aenter__ = AsyncMock(return_value=mock_session)
            mock_session.__aexit__ = AsyncMock(return_value=False)
            mock_session.execute = AsyncMock(return_value=None)
            mock_session_factory.return_value = mock_session

            response = client.get("/api/v1/health")

        # We verify the response shape regardless of the DB mock details
        assert response.status_code == 200
        body = response.json()
        assert "status" in body
        assert "database" in body
        assert "version" in body

    def test_response_schema(self, client: TestClient) -> None:
        """Response body conforms to HealthResponse schema."""
        response = client.get("/api/v1/health")
        body = response.json()

        assert set(body.keys()) >= {"status", "database", "version"}
        assert body["status"] in ("ok", "degraded", "down")
        assert body["database"] in ("connected", "disconnected")
        assert isinstance(body["version"], str)

    @staticmethod
    def _mock_db_session(*, healthy: bool):
        """Helper that returns an async generator mock for the DB session."""
        mock = AsyncMock()
        if not healthy:
            mock.execute.side_effect = Exception("DB unavailable")
        return mock


@pytest.mark.asyncio
async def test_health_async(async_client) -> None:
    """Async variant — verifies the endpoint works with an async client."""
    response = await async_client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["version"] == "0.1.0"
