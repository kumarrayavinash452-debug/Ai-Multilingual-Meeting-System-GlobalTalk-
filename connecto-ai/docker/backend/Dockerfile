# =============================================================================
# Connecto AI — Backend Dockerfile (multi-stage)
# =============================================================================

# ---- Stage 1: dependency builder ----
FROM python:3.12-slim AS builder

WORKDIR /app

# Install build tools needed for some native wheels
RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential curl \
    && rm -rf /var/lib/apt/lists/*

# Copy dependency manifests only (layer cache optimisation)
COPY backend/pyproject.toml backend/pyproject.toml

# Install dependencies into an isolated prefix
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir --prefix=/install \
       "fastapi==0.115.6" \
       "uvicorn[standard]==0.32.1" \
       "pydantic-settings==2.7.0" \
       "pydantic==2.10.3" \
       "sqlalchemy==2.0.36" \
       "asyncpg==0.30.0" \
       "alembic==1.14.0" \
       "python-dotenv==1.0.1"


# ---- Stage 2: production image ----
FROM python:3.12-slim AS production

# Security: run as non-root user
RUN groupadd --system appgroup \
    && useradd --system --gid appgroup --home /app appuser

WORKDIR /app

# Copy installed packages from builder
COPY --from=builder /install /usr/local

# Copy application source
COPY backend/ .

# Transfer ownership to appuser
RUN chown -R appuser:appgroup /app

USER appuser

# Expose the ASGI port
EXPOSE 8000

# Health check — Docker will mark the container healthy when this passes
HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=5 \
    CMD curl -f http://localhost:8000/api/v1/health || exit 1

# Entrypoint — Uvicorn serves the ASGI app
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]
