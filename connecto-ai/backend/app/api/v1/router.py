"""
Versioned API router for /api/v1.

Add new feature routers here as the application grows:
  api_router.include_router(meetings_router, prefix="/meetings", tags=["meetings"])
"""

from fastapi import APIRouter

from app.api.v1.health import router as health_router
from app.core.config import settings

api_router = APIRouter(prefix=settings.API_V1_PREFIX)

api_router.include_router(health_router, prefix="/health", tags=["health"])
