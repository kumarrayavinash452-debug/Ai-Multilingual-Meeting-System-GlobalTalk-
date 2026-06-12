"""
Health check endpoint.

GET /api/v1/health — liveness + readiness probe for container orchestration.

Returns HTTP 200 with status="ok" when the database is reachable,
or HTTP 200 with status="degraded" when the database is unreachable.
Docker/Kubernetes can treat any non-200 as a failure; we return 200
even on degraded so the load balancer can surface the error message.
"""

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.schemas.health import HealthResponse

router = APIRouter()

_VERSION = "0.1.0"


@router.get(
    "/",
    response_model=HealthResponse,
    summary="Health check",
    description="Returns liveness and readiness information for the service.",
)
async def health_check(
    db: AsyncSession = Depends(get_db),
) -> HealthResponse:
    """
    Check service health.

    Postconditions:
      - Returns status="ok" if and only if the database query succeeds.
      - Returns status="degraded" if the database is unreachable.
      - Always returns HTTP 200 (degraded state is surfaced in the body).
    """
    try:
        await db.execute(text("SELECT 1"))
        db_status: str = "connected"
    except Exception:
        db_status = "disconnected"

    overall = "ok" if db_status == "connected" else "degraded"

    return HealthResponse(
        status=overall,  # type: ignore[arg-type]
        database=db_status,  # type: ignore[arg-type]
        version=_VERSION,
    )
