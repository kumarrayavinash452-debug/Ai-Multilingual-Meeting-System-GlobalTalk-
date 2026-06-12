# Environment Variables Reference

## Root `.env` (Docker Compose)

| Variable | Required | Default | Description |
|---|---|---|---|
| `POSTGRES_USER` | No | `postgres` | PostgreSQL superuser username |
| `POSTGRES_PASSWORD` | **Yes** | — | PostgreSQL password (must be set) |
| `POSTGRES_DB` | No | `connecto_ai` | Database name |
| `POSTGRES_PORT` | No | `5432` | Host port PostgreSQL is exposed on |
| `SECRET_KEY` | **Yes** | — | App secret for signing tokens (min 32 chars) |
| `DEBUG` | No | `false` | Enable debug mode & Swagger UI |
| `APP_NAME` | No | `Connecto AI` | Application display name |
| `ALLOWED_ORIGINS` | No | `http://localhost:3000` | CORS allowed origins (comma-separated) |
| `BACKEND_PORT` | No | `8000` | Host port the backend is exposed on |
| `NEXT_PUBLIC_API_URL` | No | `http://localhost:8000` | Backend URL as seen from the browser |
| `FRONTEND_PORT` | No | `3000` | Host port the frontend is exposed on |

## Frontend `.env.local`

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | **Yes** | Backend API base URL (browser-accessible) |
| `NEXT_PUBLIC_APP_NAME` | **Yes** | Display name shown in the UI and `<title>` |

## Backend `.env`

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | **Yes** | SQLAlchemy async PostgreSQL connection string |
| `SECRET_KEY` | **Yes** | Secret for signing JWTs and session tokens |
| `DEBUG` | No | Enables verbose logging and `/docs` endpoint |
| `ALLOWED_ORIGINS` | No | Space or comma-separated CORS origins |
| `APP_NAME` | No | Application name shown in API metadata |

## Generating a Secret Key

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

## Security Notes

- Never commit `.env`, `.env.local`, or any file containing real secret values.
- `NEXT_PUBLIC_*` variables are embedded into the client-side JavaScript bundle — never put secrets in them.
- `SECRET_KEY` must be unique per environment (dev / staging / production).
