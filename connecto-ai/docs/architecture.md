# Architecture Overview

## Stack

| Layer | Technology | Version |
|---|---|---|
| Frontend | Next.js (App Router) | 15.x |
| UI | React | 19.x |
| Styling | Tailwind CSS | 3.x |
| Type safety | TypeScript | 5.x |
| Backend | FastAPI | 0.115.x |
| ORM | SQLAlchemy (async) | 2.x |
| Validation | Pydantic v2 | 2.x |
| Database | PostgreSQL | 16 |
| Migrations | Alembic | 1.x |
| Containerisation | Docker + Compose | 27.x / 2.29.x |

## Request Flow

```
Browser
  └─ Next.js SSR/RSC (port 3000)
       └─ fetch() → FastAPI (port 8000)
                       └─ SQLAlchemy → PostgreSQL (port 5432)
```

## Directory Layout

```
connecto-ai/
├── frontend/           Next.js 15 application
│   └── src/
│       ├── app/        App Router pages and layouts
│       ├── components/ Reusable React components
│       ├── lib/        Utilities (API client, env validation)
│       ├── types/      Shared TypeScript types
│       └── test/       Test setup
├── backend/            FastAPI application
│   ├── app/
│   │   ├── api/v1/     Route handlers
│   │   ├── core/       Config, database, dependencies
│   │   ├── models/     SQLAlchemy ORM models
│   │   └── schemas/    Pydantic request/response schemas
│   ├── alembic/        Database migration scripts
│   └── tests/          pytest test suite
├── docker/
│   ├── backend/        Backend Dockerfile
│   ├── frontend/       Frontend Dockerfile
│   └── postgres/       PostgreSQL init scripts
├── docs/               Project documentation
├── docker-compose.yml      Production Compose config
├── docker-compose.dev.yml  Development overrides
└── .env.example            Environment variable template
```

## Design Decisions

**Why async SQLAlchemy?**
FastAPI is fully async; using `asyncpg` with `AsyncSession` ensures no blocking I/O on the thread pool, allowing higher concurrency under load.

**Why UUID primary keys?**
UUIDs avoid sequential ID enumeration in URLs, reduce coupling between services, and are safe to generate client-side if needed.

**Why server-managed timestamps?**
Using `server_default=func.now()` lets PostgreSQL set timestamps with guaranteed accuracy, avoiding clock skew between application servers.

**Why `output: standalone` in Next.js?**
The standalone output bundles only the files needed to run the server, producing a minimal Docker image without copying the full `node_modules` directory.
