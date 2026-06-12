# Development Guide

## Prerequisites

| Tool | Minimum version |
|---|---|
| Docker | 27.x |
| Docker Compose | 2.29.x |
| Node.js | 22.x (for local frontend dev) |
| Python | 3.12.x (for local backend dev) |

## Quick Start (Docker)

```bash
# 1. Clone the repo
git clone <repo-url> connecto-ai
cd connecto-ai

# 2. Create your .env file
cp .env.example .env
# Edit .env — set POSTGRES_PASSWORD and SECRET_KEY to real values

# 3. Start all services
docker compose up --build

# Services:
#   Frontend → http://localhost:3000
#   Backend  → http://localhost:8000
#   API docs → http://localhost:8000/docs  (DEBUG=true only)
#   Postgres → localhost:5432
```

## Local Frontend Development

```bash
cd frontend

# Install dependencies
npm install

# Create local env
cp .env.local.example .env.local

# Start dev server (Turbopack)
npm run dev
# → http://localhost:3000

# Type check
npm run type-check

# Run tests
npm test

# Lint
npm run lint
```

## Local Backend Development

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate

# Install dependencies (including dev extras)
pip install -e ".[dev]"

# Create .env
cp .env.example .env
# Edit .env — ensure DATABASE_URL points to a running PostgreSQL instance

# Run migrations
alembic upgrade head

# Start dev server (with hot reload)
uvicorn app.main:app --reload --port 8000

# Run tests
pytest -v

# Lint / format
ruff check .
ruff format .

# Type check
mypy app/
```

## Database Migrations

```bash
cd backend

# Create a new migration after changing a model
alembic revision --autogenerate -m "add_users_table"

# Apply all pending migrations
alembic upgrade head

# Roll back one migration
alembic downgrade -1
```

## Running Tests

### Frontend

```bash
cd frontend
npm test            # single run
npm run test:watch  # watch mode
```

### Backend

```bash
cd backend
pytest -v                          # all tests
pytest tests/test_health.py -v    # specific file
pytest --cov=app --cov-report=html # with coverage report
```

## Code Quality

### Frontend

- **ESLint** — `npm run lint`
- **TypeScript** — `npm run type-check`
- `strict: true` is enforced in `tsconfig.json`; no implicit `any`

### Backend

- **Ruff** — `ruff check . && ruff format .`
- **Mypy** — `mypy app/` (strict mode)
