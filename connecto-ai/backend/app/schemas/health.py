"""Pydantic schemas for the health check endpoint."""

from typing import Literal

from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Response body for GET /api/v1/health."""

    status: Literal["ok", "degraded", "down"]
    database: Literal["connected", "disconnected"]
    version: str
