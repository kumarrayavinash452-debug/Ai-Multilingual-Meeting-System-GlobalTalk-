# Connecto AI

AI-powered collaboration platform — production-ready monorepo.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15 · React 19 · TypeScript · Tailwind CSS |
| Backend | FastAPI · SQLAlchemy (async) · Pydantic v2 |
| Database | PostgreSQL 16 |
| Infrastructure | Docker · Docker Compose |

## Project Structure

```
connecto-ai/
├── frontend/               Next.js 15 application (TypeScript)
│   └── src/
│       ├── app/            App Router pages & layouts
│       ├── components/ui/  Shared UI primitives (Button, Input)
│       ├── lib/            API client, env validation
│       └── types/          Shared TypeScript types
├── backend/                FastAPI application (Python 3.12)
│   ├── app/
│   │   ├── api/v1/         Route handlers
│   │   ├── core/           Config, database
│   │   ├── models/         SQLAlchemy ORM models
│   │   └── schemas/        Pydantic schemas
│   ├── alembic/            Database migrations
│   └── tests/              pytest test suite
├── docker/
│   ├── backend/Dockerfile
│   ├── frontend/Dockerfile
│   └── postgres/init.sql
├── docs/                   Architecture, dev guide, env vars reference
├── docker-compose.yml      Production Compose config
├── docker-compose.dev.yml  Development overrides
└── .env.example            Environment variable template
```

## Quick Start

### 1. Clone and configure

```bash
git clone <repo-url> connecto-ai
cd connecto-ai
cp .env.example .env
```

Edit `.env` and set:
- `POSTGRES_PASSWORD` — a strong database password
- `SECRET_KEY` — generate with `python -c "import secrets; print(secrets.token_hex(32))"`

### 2. Start all services

```bash
docker compose up --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (dev only) | http://localhost:8000/docs |
| PostgreSQL | localhost:5432 |

### 3. Run database migrations

```bash
docker compose exec backend alembic upgrade head
```

## Local Development

See [docs/development.md](docs/development.md) for full instructions on running the frontend and backend outside Docker with hot reload.

## Testing

```bash
# Frontend
cd frontend && npm test

# Backend
cd backend && pytest -v
```

## Environment Variables

See [docs/environment-variables.md](docs/environment-variables.md) for a full reference.

## Documentation

- [Architecture Overview](docs/architecture.md)
- [Development Guide](docs/development.md)
- [Environment Variables](docs/environment-variables.md)

## License

MIT
