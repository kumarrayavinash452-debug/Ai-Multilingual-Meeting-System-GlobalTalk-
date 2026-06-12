# Design Document: Connecto AI Monorepo

## Overview

Connecto AI is a production-ready monorepo that houses a Next.js 15 frontend and a FastAPI backend, orchestrated via Docker Compose. The project is structured to support scalable AI-powered meeting and collaboration features, with a clean separation between frontend, backend, infrastructure, and documentation concerns.

The monorepo establishes foundational scaffolding — typed interfaces, environment templates, CI-ready Docker configurations, and consistent tooling — so that feature development can begin immediately on a stable, well-understood base. No application features are implemented at this stage; the goal is to produce a fully configured, runnable skeleton.

The design follows a layered architecture: the Next.js frontend communicates with the FastAPI backend over HTTP (REST), the backend persists data to PostgreSQL, and all services are containerised for consistent local development and production parity.

---

## Architecture

```mermaid
graph TD
    subgraph Browser
        FE[Next.js 15 Frontend<br/>TypeScript · Tailwind CSS]
    end

    subgraph Docker Network
        BE[FastAPI Backend<br/>Python · SQLAlchemy · Pydantic]
        DB[(PostgreSQL 16)]
    end

    FE -- "HTTP/REST :8000" --> BE
    BE -- "SQLAlchemy ORM" --> DB

    subgraph Infrastructure
        DC[Docker Compose]
        DC --> FE
        DC --> BE
        DC --> DB
    end
```

---

## Sequence Diagrams

### Application Startup

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant DC as Docker Compose
    participant DB as PostgreSQL
    participant BE as FastAPI
    participant FE as Next.js

    Dev->>DC: docker compose up --build
    DC->>DB: Start postgres container
    DB-->>DC: Healthy (port 5432)
    DC->>BE: Start backend container
    BE->>DB: Run Alembic migrations
    DB-->>BE: Migrations applied
    BE-->>DC: Healthy (port 8000)
    DC->>FE: Start frontend container
    FE-->>DC: Healthy (port 3000)
    DC-->>Dev: All services ready
```

### Frontend → Backend API Call

```mermaid
sequenceDiagram
    participant UI as React Component
    participant API as API Client (lib/api.ts)
    participant BE as FastAPI Router
    participant SVC as Service Layer
    participant ORM as SQLAlchemy

    UI->>API: apiClient.get('/health')
    API->>BE: GET /api/v1/health
    BE->>SVC: health_check()
    SVC->>ORM: db.execute(select(1))
    ORM-->>SVC: OK
    SVC-->>BE: HealthResponse
    BE-->>API: 200 { status: "ok" }
    API-->>UI: HealthResponse
```

---

## Components and Interfaces

### Frontend Components

#### `lib/api.ts` — API Client

**Purpose**: Centralised, typed HTTP client for all backend communication.

**Interface**:
```typescript
interface ApiClient {
  get<T>(path: string, options?: RequestInit): Promise<T>
  post<T>(path: string, body: unknown, options?: RequestInit): Promise<T>
  put<T>(path: string, body: unknown, options?: RequestInit): Promise<T>
  delete<T>(path: string, options?: RequestInit): Promise<T>
}

function createApiClient(baseUrl: string): ApiClient
```

**Responsibilities**:
- Prefix all requests with `NEXT_PUBLIC_API_URL`
- Attach `Content-Type: application/json` header by default
- Throw typed `ApiError` on non-2xx responses
- Support server-side and client-side usage (no `window` dependency)

---

#### `lib/env.ts` — Environment Validation

**Purpose**: Validate and expose typed environment variables at startup.

**Interface**:
```typescript
interface ClientEnv {
  NEXT_PUBLIC_API_URL: string
  NEXT_PUBLIC_APP_NAME: string
}

interface ServerEnv extends ClientEnv {
  DATABASE_URL: string  // available server-side only
}

function validateEnv(): ClientEnv   // called in layout.tsx
```

---

#### `components/ui/` — Shared UI Primitives

**Purpose**: Base Tailwind-styled components used across all feature pages.

**Interface** (representative subset):
```typescript
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

function Button(props: ButtonProps): JSX.Element

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

function Input(props: InputProps): JSX.Element
```

---

### Backend Components

#### `app/core/config.py` — Settings

**Purpose**: Pydantic Settings model that reads all config from environment variables.

**Interface**:
```python
class Settings(BaseSettings):
    APP_NAME: str = "Connecto AI"
    DEBUG: bool = False
    DATABASE_URL: str
    SECRET_KEY: str
    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000"]
    API_V1_PREFIX: str = "/api/v1"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
```

---

#### `app/core/database.py` — Database Session

**Purpose**: SQLAlchemy async engine and session factory.

**Interface**:
```python
engine: AsyncEngine
AsyncSessionLocal: async_sessionmaker[AsyncSession]

async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency that yields a database session."""
    ...
```

---

#### `app/api/v1/router.py` — API Router

**Purpose**: Aggregates all versioned API routers.

**Interface**:
```python
api_router = APIRouter(prefix="/api/v1")
api_router.include_router(health_router, prefix="/health", tags=["health"])
```

---

#### `app/api/v1/health.py` — Health Check Endpoint

**Purpose**: Liveness and readiness probe for container orchestration.

**Interface**:
```python
class HealthResponse(BaseModel):
    status: Literal["ok", "degraded", "down"]
    database: Literal["connected", "disconnected"]
    version: str

@router.get("/", response_model=HealthResponse)
async def health_check(db: AsyncSession = Depends(get_db)) -> HealthResponse:
    ...
```

---

## Data Models

### Frontend Types (`types/index.ts`)

```typescript
// Base API response envelope
interface ApiResponse<T> {
  data: T
  message?: string
  errors?: ApiError[]
}

interface ApiError {
  code: string
  message: string
  field?: string
}

// Pagination
interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    total: number
    page: number
    pageSize: number
    totalPages: number
  }
}
```

### Backend Models (`app/models/base.py`)

```python
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from sqlalchemy import DateTime, func
import uuid

class Base(DeclarativeBase):
    pass

class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

class UUIDMixin:
    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True, default=uuid.uuid4
    )
```

**Validation Rules**:
- All primary keys are UUID v4
- `created_at` / `updated_at` are set by the database server, not the application
- All datetimes are timezone-aware (UTC)

---

## Algorithmic Pseudocode

### Application Bootstrap (FastAPI)

```pascal
PROCEDURE startup()
  INPUT: environment variables
  OUTPUT: running ASGI application

  SEQUENCE
    settings ← Settings()  // validate env vars; raise on missing required
    engine ← create_async_engine(settings.DATABASE_URL, echo=settings.DEBUG)

    app ← FastAPI(title=settings.APP_NAME, lifespan=lifespan)

    // Register middleware
    app.add_middleware(CORSMiddleware, allow_origins=settings.ALLOWED_ORIGINS)
    app.add_middleware(TrustedHostMiddleware)

    // Register routers
    app.include_router(api_router)

    RETURN app
  END SEQUENCE
END PROCEDURE

PROCEDURE lifespan(app)
  SEQUENCE
    // Startup phase
    connection ← engine.connect()
    ASSERT connection IS NOT NULL
    LOG "Database connection established"

    YIELD  // application runs here

    // Shutdown phase
    engine.dispose()
    LOG "Database connection closed"
  END SEQUENCE
END PROCEDURE
```

**Preconditions**:
- `DATABASE_URL`, `SECRET_KEY` environment variables must be set
- PostgreSQL must be reachable at `DATABASE_URL`

**Postconditions**:
- All routers registered and serving
- Database connection pool active
- CORS configured for allowed origins

---

### Next.js Root Layout Bootstrap

```pascal
PROCEDURE RootLayout(children)
  INPUT: React children nodes
  OUTPUT: HTML document shell

  SEQUENCE
    env ← validateEnv()  // throws if NEXT_PUBLIC_API_URL is missing
    metadata ← buildMetadata(env.NEXT_PUBLIC_APP_NAME)

    RETURN (
      <html lang="en">
        <body className={inter.className}>
          <Providers>
            {children}
          </Providers>
        </body>
      </html>
    )
  END SEQUENCE
END PROCEDURE
```

**Preconditions**:
- `NEXT_PUBLIC_API_URL` must be defined in the build environment

**Postconditions**:
- All pages rendered within the shared layout shell
- Font and global styles applied

---

### Docker Compose Health-Gate

```pascal
PROCEDURE waitForHealthy(services)
  INPUT: list of service names
  OUTPUT: all services healthy OR timeout error

  FOR each service IN services DO
    retries ← 0
    WHILE service.health ≠ "healthy" AND retries < MAX_RETRIES DO
      WAIT INTERVAL
      retries ← retries + 1
    END WHILE

    IF service.health ≠ "healthy" THEN
      RAISE TimeoutError("Service " + service.name + " failed to become healthy")
    END IF
  END FOR
END PROCEDURE
```

**Loop Invariant**: `retries` increases monotonically; all previously checked services remain healthy.

**Postconditions**:
- All services are healthy before dependent services start
- `backend` only starts after `db` is healthy
- `frontend` only starts after `backend` is healthy

---

## Key Functions with Formal Specifications

### `get_db()` — Database Session Dependency

```python
async def get_db() -> AsyncGenerator[AsyncSession, None]
```

**Preconditions**:
- `engine` is initialised and connected
- Connection pool has available connections

**Postconditions**:
- Yields exactly one `AsyncSession` per request
- Session is committed on successful request completion
- Session is rolled back on exception
- Session is always closed (finally block)

**Loop Invariants**: N/A (generator, not a loop)

---

### `apiClient.get<T>()` — Frontend HTTP GET

```typescript
async function get<T>(path: string, options?: RequestInit): Promise<T>
```

**Preconditions**:
- `path` starts with `/`
- `baseUrl` (from env) is a valid URL

**Postconditions**:
- Returns `T` on HTTP 2xx
- Throws `ApiError` with `code` and `message` on HTTP 4xx/5xx
- Never returns `undefined` (throws instead)

---

### `validateEnv()` — Environment Validation

```typescript
function validateEnv(): ClientEnv
```

**Preconditions**:
- Called at module load time (not lazily)

**Postconditions**:
- Returns fully typed `ClientEnv` if all required vars are present
- Throws `Error` with a descriptive message listing all missing variables if any are absent
- Never returns partial env object

---

## Example Usage

### Calling the API from a React Server Component

```typescript
// app/page.tsx
import { createApiClient } from '@/lib/api'

const api = createApiClient(process.env.NEXT_PUBLIC_API_URL!)

export default async function HomePage() {
  const health = await api.get<{ status: string }>('/api/v1/health')

  return (
    <main className="flex min-h-screen items-center justify-center">
      <p className="text-lg font-semibold">
        API Status: {health.status}
      </p>
    </main>
  )
}
```

### Defining a FastAPI Endpoint

```python
# app/api/v1/health.py
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.core.database import get_db
from app.schemas.health import HealthResponse

router = APIRouter()

@router.get("/", response_model=HealthResponse)
async def health_check(db: AsyncSession = Depends(get_db)) -> HealthResponse:
    try:
        await db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        db_status = "disconnected"

    return HealthResponse(
        status="ok" if db_status == "connected" else "degraded",
        database=db_status,
        version="0.1.0",
    )
```

### Docker Compose service definition

```yaml
services:
  backend:
    build:
      context: ../backend
      dockerfile: ../docker/backend/Dockerfile
    environment:
      - DATABASE_URL=postgresql+asyncpg://postgres:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/api/v1/health"]
      interval: 10s
      timeout: 5s
      retries: 5
```

---

## Correctness Properties

- **ENV-1**: ∀ service s, s starts only if all declared environment variables are present and non-empty.
- **DB-1**: ∀ request r handled by the backend, the database session associated with r is closed after r completes (success or failure).
- **DB-2**: ∀ request r that raises an unhandled exception, the database transaction for r is rolled back before the session is closed.
- **API-1**: ∀ API response from the backend, the response body conforms to the declared Pydantic response model.
- **CORS-1**: ∀ cross-origin request, the request is rejected unless the origin is listed in `ALLOWED_ORIGINS`.
- **HEALTH-1**: The `/api/v1/health` endpoint returns HTTP 200 if and only if the database is reachable.
- **TYPE-1**: ∀ TypeScript file in `frontend/`, all types are explicit (no implicit `any`; `strict: true` in `tsconfig.json`).
- **DOCKER-1**: ∀ container c, c depends_on its upstream services with `condition: service_healthy` — no race conditions at startup.

---

## Error Handling

### Missing Environment Variable

**Condition**: A required env var is absent at container startup.
**Response**: Application refuses to start; logs the missing variable name.
**Recovery**: Developer adds the variable to `.env` and restarts the container.

### Database Unreachable

**Condition**: PostgreSQL container is not yet ready when the backend starts.
**Response**: Docker Compose health-check retries; `depends_on: condition: service_healthy` prevents the backend from starting until DB is healthy.
**Recovery**: Automatic — Docker Compose retries up to `retries` times.

### API 4xx / 5xx from Frontend

**Condition**: Backend returns a non-2xx HTTP status.
**Response**: `apiClient` throws a typed `ApiError`; React Error Boundary catches and displays a user-friendly message.
**Recovery**: User retries the action; error is logged to the console (and eventually to an observability service).

### TypeScript Compilation Error

**Condition**: A type error is introduced in the frontend code.
**Response**: `tsc --noEmit` (run in CI) fails with a descriptive error.
**Recovery**: Developer fixes the type error; `next build` succeeds.

---

## Testing Strategy

### Unit Testing Approach

- **Frontend**: Vitest + React Testing Library for component and utility tests.
  - Key cases: `validateEnv` throws on missing vars, `apiClient` throws `ApiError` on 4xx, Button renders correct variant classes.
- **Backend**: pytest + pytest-asyncio for route handlers and service functions.
  - Key cases: health endpoint returns `"ok"` when DB is reachable, returns `"degraded"` when DB is down.

### Property-Based Testing Approach

**Property Test Libraries**: `fast-check` (frontend TypeScript), `hypothesis` (backend Python).

- **Frontend**: For any valid `ApiResponse<T>`, `parseResponse` returns a non-null `T`.
- **Backend**: For any `Settings` object constructed from valid env vars, `settings.DATABASE_URL` is a well-formed PostgreSQL URL.

### Integration Testing Approach

- Docker Compose spins up the full stack; Playwright runs end-to-end smoke tests against `http://localhost:3000`.
- Key case: Homepage loads and displays `API Status: ok`.

---

## Performance Considerations

- FastAPI uses async I/O throughout (`asyncpg` driver, `AsyncSession`) — no blocking DB calls.
- Next.js App Router uses React Server Components by default — HTML is streamed from the server, reducing client JavaScript bundle size.
- PostgreSQL connection pool is managed by SQLAlchemy (`pool_size=10`, `max_overflow=20` defaults).
- Static assets served by Next.js built-in asset optimisation (image compression, font subsetting).

---

## Security Considerations

- `SECRET_KEY` is never committed; it lives in `.env` (gitignored) and injected via Docker secrets / CI environment.
- CORS is restricted to explicit `ALLOWED_ORIGINS`; wildcard `*` is never used in production.
- All SQL access is via SQLAlchemy ORM / parameterised queries — no raw string interpolation.
- `TrustedHostMiddleware` is enabled on the FastAPI app to prevent HTTP Host header injection.
- Docker images run as non-root users (`USER appuser` in Dockerfiles).
- `NEXT_PUBLIC_*` variables are the only ones exposed to the browser; all secrets remain server-side.

---

## Dependencies

### Frontend

| Package | Version | Purpose |
|---|---|---|
| next | ^15.0.0 | Framework |
| react | ^19.0.0 | UI library |
| react-dom | ^19.0.0 | DOM renderer |
| typescript | ^5.0.0 | Type safety |
| tailwindcss | ^3.4.0 | Utility CSS |
| eslint | ^9.0.0 | Linting |
| eslint-config-next | ^15.0.0 | Next.js ESLint rules |

### Backend

| Package | Version | Purpose |
|---|---|---|
| fastapi | ^0.115.0 | Web framework |
| uvicorn[standard] | ^0.32.0 | ASGI server |
| pydantic-settings | ^2.6.0 | Settings management |
| sqlalchemy | ^2.0.0 | ORM |
| asyncpg | ^0.30.0 | Async PostgreSQL driver |
| alembic | ^1.14.0 | Database migrations |
| python-dotenv | ^1.0.0 | `.env` file loading |

### Infrastructure

| Tool | Version | Purpose |
|---|---|---|
| PostgreSQL | 16 | Primary database |
| Docker | ≥ 27 | Containerisation |
| Docker Compose | ≥ 2.29 | Multi-service orchestration |
