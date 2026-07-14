# BeautyStore API — Backend Foundation (Phase 8)

Production-ready FastAPI architecture for the Beauty Products E-Commerce platform.

This phase establishes infrastructure only — **no business APIs**.

## Stack

| Layer | Technology |
|-------|------------|
| Language | Python 3.13+ |
| Framework | FastAPI |
| ORM | SQLAlchemy 2.0 |
| Database | PostgreSQL 17 |
| Migrations | Alembic |
| Validation | Pydantic v2 |
| Passwords | Argon2 |
| Auth (ready) | JWT + Refresh + RBAC scaffolding |

## Quick start

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # or: cp .env.example .env

# Ensure PostgreSQL is running and DATABASE_URL is correct
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## URLs

| Resource | Path |
|----------|------|
| Health | `GET /health` and `GET /api/v1/health` |
| Version | `GET /version` and `GET /api/v1/version` |
| Swagger | `/api/docs` |
| ReDoc | `/api/redoc` |
| OpenAPI | `/api/openapi.json` |

## Architecture

```
API  →  Service  →  Repository  →  Database
```

| Package | Responsibility |
|---------|----------------|
| `api/` | HTTP routes only |
| `services/` | Business logic |
| `repositories/` | CRUD / DB access |
| `schemas/` | Pydantic request/response |
| `models/` | SQLAlchemy models |
| `dependencies/` | FastAPI `Depends` |
| `middleware/` | Request ID, logging, security headers |
| `security/` | JWT, Argon2, RBAC keys |
| `exceptions/` | Typed errors + global handlers |
| `workers/` | Reserved for background jobs |

## Standard response envelope

Success:

```json
{
  "success": true,
  "message": "",
  "data": {},
  "pagination": null,
  "meta": null
}
```

Error:

```json
{
  "success": false,
  "message": "",
  "errors": []
}
```

## Alembic / apply schema

```bash
cd backend
.\.venv\Scripts\activate

# Option A — Alembic (preferred once DB is reachable)
alembic upgrade head

# Option B — direct create_all helper
python scripts/apply_phase9_schema.py
```

Phase 9 revision: `0002_phase9_initial_schema` (creates all domain tables).

## Tests

```bash
pytest
ruff check app
```

## Phase 8 scope (done)

- FastAPI app factory + lifespan
- Pydantic Settings + `.env.example`
- SQLAlchemy engine / session DI
- Alembic configured
- Logging + middleware (CORS, GZip, Request ID, security headers)
- Exception hierarchy + global handlers
- Health + version endpoints
- Swagger / ReDoc
- Security scaffolding (JWT helpers, Argon2, permission keys)
- Empty `/api/v1/*` module routers reserved for future features

## Not in this phase

- Authentication endpoints
- Product / order / customer CRUD
- SQLAlchemy domain models
- Business services
