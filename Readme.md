# X-Poll

## 1. Intro

X-Poll is a polling application where users can create polls, share them, participate in polls, and view voting results.

The project is built using a modern full-stack architecture with Next.js on the frontend and FastAPI on the backend. PostgreSQL is used for persistent data storage.

The application is designed with a modular architecture, separating frontend features, backend business logic, database operations, and infrastructure responsibilities.

### Project Structure

```text
x-poll/
├── client/                 # Next.js frontend
│   ├── app/
│   ├── features/
│   ├── components/
│   └── ...
│
├── server/                 # FastAPI backend
│   ├── app/
│   │   ├── core/
│   │   ├── features/
│   │   └── ...
│   ├── alembic/
│   ├── requirements.txt
│   └── ...
│
└── README.md
```

---

## 2. Technologies

This section covers the main technologies used in X-Poll and the purpose of each.

### Frontend

| Technology | Purpose |
|---|---|
| [Next.js](https://nextjs.org/) | React framework used to build the frontend, handle routing, server rendering, and API rewrites. |
| [React](https://react.dev/) | Component-based library for building interactive user interfaces. |
| [TypeScript](https://www.typescriptlang.org/) | Adds static typing to JavaScript and improves code maintainability. |
| [Tailwind CSS](https://tailwindcss.com/) | Utility-first CSS framework used for styling and responsive layouts. |
| [shadcn/ui](https://ui.shadcn.com/) | Reusable UI components used to build a consistent interface. |
| [Redux Toolkit](https://redux-toolkit.js.org/) | Manages shared client-side application state. |
| [RTK Query](https://redux-toolkit.js.org/rtk-query/overview) | Handles API requests, server-state caching, loading states, and cache invalidation. |
| [React Hook Form](https://react-hook-form.com/) | Manages form state and form submissions efficiently. |
| [Zod](https://zod.dev/) | Validates form inputs and application data using schemas. |
| [Dexie.js](https://dexie.org/) | Provides a convenient abstraction over IndexedDB for browser-side storage. |
| [date-fns](https://date-fns.org/) | Handles date formatting and date-related operations. |
| [Lucide](https://lucide.dev/) | Provides icons used throughout the application. |

#### Next.js

Next.js is the frontend framework used to build X-Poll.

It provides several capabilities:

- App Router for file-system-based routing.
- Server Components and Client Components.
- Server-side rendering where required.
- Built-in loading and error handling conventions.
- Rewrites for forwarding API requests to the FastAPI backend.

The App Router is used to organize application routes and layouts.

#### Redux Toolkit & RTK Query

Redux Toolkit manages shared client-side state, while RTK Query manages server-side data.

RTK Query is responsible for:

- Fetching poll and user data.
- Caching API responses.
- Managing loading and error states.
- Handling mutations such as creating polls and submitting votes.
- Invalidating cached data when mutations occur.

This avoids manually implementing API caching and request lifecycle management.

#### Tailwind CSS & shadcn/ui

Tailwind CSS is used for styling the application.

shadcn/ui provides reusable UI components such as buttons, dialogs, dropdowns, forms, and other interface elements.

Together, they help maintain a consistent design system.

---

### Backend

| Technology | Purpose |
|---|---|
| [Python](https://www.python.org/) | Primary programming language for the backend. |
| [FastAPI](https://fastapi.tiangolo.com/) | Web framework used to build REST APIs. |
| [Uvicorn](https://www.uvicorn.org/) | ASGI server used to run the FastAPI application. |
| [SQLAlchemy](https://www.sqlalchemy.org/) | ORM used to interact with PostgreSQL through Python models and queries. |
| [Alembic](https://alembic.sqlalchemy.org/) | Manages database schema migrations and version history. |
| [Psycopg](https://www.psycopg.org/psycopg3/docs/) | PostgreSQL driver used by SQLAlchemy to communicate with the database. |
| [Pydantic](https://docs.pydantic.dev/) | Validates request data and serializes API responses. |
| [Pydantic Settings](https://docs.pydantic.dev/latest/concepts/pydantic_settings/) | Manages application configuration and environment variables. |

#### FastAPI

FastAPI is the backend framework responsible for exposing REST APIs.

It handles:

- Authentication and authorization.
- Poll creation and management.
- Vote submission and validation.
- Poll statistics and results.
- User management.
- Request validation and response serialization.

FastAPI uses Python type hints and Pydantic schemas to validate incoming requests and structure API responses.

#### SQLAlchemy

SQLAlchemy is used as the ORM and database access layer.

It provides:

- Python models representing database tables.
- Relationships between database entities.
- Database queries using Python.
- Transaction management.
- Session management.

This allows the backend to interact with PostgreSQL without writing raw SQL for every operation.

#### Alembic

Alembic manages database schema changes.

Whenever a SQLAlchemy model changes, Alembic can generate a migration script describing the required database changes.

Migration scripts are version-controlled and can be applied to development and production databases.

#### Pydantic

Pydantic validates incoming API payloads and serializes outgoing responses.

It helps maintain consistent API contracts and catches invalid data before it reaches the business logic.

---

### Database

| Technology | Purpose |
|---|---|
| [PostgreSQL](https://www.postgresql.org/) | Relational database used to store application data. |
| [Prisma Postgres](https://www.prisma.io/postgres) | Managed PostgreSQL hosting platform. |
| [Psycopg 3](https://www.psycopg.org/psycopg3/docs/) | Python PostgreSQL database driver. |

PostgreSQL stores persistent application data, including:

- Users
- Polls
- Poll options
- Votes
- User sessions

SQLAlchemy handles database operations, while Alembic manages schema migrations.

---

## 3. Infra

This section explains how the application is hosted, deployed, configured, and monitored.

### Infrastructure Overview

| Component | Platform | Responsibility |
|---|---|---|
| Source Code | [GitHub](https://github.com/) | Version control and source code management. |
| Frontend Hosting | [Vercel](https://vercel.com/) | Builds and hosts the Next.js application. |
| Backend Hosting | [Render](https://render.com/) | Hosts the FastAPI application. |
| Database Hosting | [Prisma Postgres](https://www.prisma.io/postgres) | Provides managed PostgreSQL hosting. |
| Database Migrations | [Alembic](https://alembic.sqlalchemy.org/) | Applies database schema changes. |
| Uptime Monitoring | [UptimeRobot](https://uptimerobot.com/) | Checks backend availability and sends alerts. |
| Scheduled Requests | [cron-job.org](https://cron-job.org/) | Sends periodic health-check requests. |

### Application Architecture

```text
                    USER
                      |
                      v
              Next.js Frontend
                   Vercel
                      |
                      | /api/*
                      v
              Next.js Rewrites
                      |
                      v
               FastAPI Backend
                   Render
                      |
                      v
                  SQLAlchemy
                      |
                      v
                  Psycopg
                      |
                      v
              Prisma Postgres
```

The frontend communicates with the backend through Next.js rewrites.

The backend handles business logic and database operations, while PostgreSQL stores persistent application data.

---

### Frontend Hosting — Vercel

Website: https://vercel.com/

Vercel hosts the Next.js frontend.

**Why Vercel?**

- Native support for Next.js.
- Automatic builds and deployments from GitHub.
- HTTPS and custom domain support.
- Environment-specific configuration.
- Convenient deployment previews.

**Configuration:**

For the X-Poll frontend:

```text
Root Directory: client
Framework: Next.js
```

#### Environment Variables

Configure the following under:

Vercel → Project → Settings → Environment Variables

```env
BACKEND_URL=https://your-api.onrender.com
```

#### Next.js Rewrites

The frontend uses rewrites to forward API requests to FastAPI.

`client/next.config.ts`:

```typescript
import type { NextConfig } from "next";

const backendUrl =
  process.env.BACKEND_URL || "http://localhost:8000";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
```

This allows the frontend to make API calls using relative URLs:

```typescript
fetch("/api/polls");
```

The destination changes depending on the environment.

**Local development:**

```text
http://localhost:8001/api/polls
             |
             v
http://localhost:8000/api/polls
```

**Production:**

```text
https://your-frontend.vercel.app/api/polls
             |
             v
https://your-api.onrender.com/api/polls
```

---

### Backend Hosting — Render

Website: https://render.com/

Render hosts the FastAPI backend as a Web Service.

**Why Render?**

- Simple deployment from GitHub.
- Python application support.
- Managed application hosting.
- Environment variable management.
- Application logs and health checks.

#### Render Configuration

| Setting | Value |
|---|---|
| Service Type | Web Service |
| Runtime | Python |
| Root Directory | `server` |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Instance Type | Free |
| Health Check Path | `/healthz` |

#### Environment Variables

Configure the following under:

Render → Web Service → Environment

```env
ENVIRONMENT=production
DATABASE_URL=postgresql+psycopg://...
JWT_SECRET_KEY=...
JWT_ALGORITHM=HS256
```

Add all other required production secrets and configuration values.

**Note:** Render Free services can spin down after 15 minutes without inbound traffic. The first request after inactivity can experience a cold start.

---

### Database Hosting — Prisma Postgres

Website: https://www.prisma.io/postgres

Prisma Postgres is the managed PostgreSQL database used by X-Poll.

**Why Prisma Postgres?**

- Managed PostgreSQL infrastructure.
- No need to maintain a database server manually.
- Database access through standard PostgreSQL connection strings.
- SQL access and database inspection through Prisma Studio.

#### Connection URL

For SQLAlchemy with Psycopg 3:

```env
DATABASE_URL=postgresql+psycopg://USERNAME:PASSWORD@HOST:5432/DATABASE_NAME?sslmode=require
```

The `postgresql+psycopg://` scheme tells SQLAlchemy to use the Psycopg 3 driver.

#### Viewing Database Tables

Open:

Prisma Console → Project → Development → Database → Studio → SQL

List tables:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

View records:

```sql
SELECT *
FROM users
LIMIT 10;
```

---

### Database Migrations — Alembic

Documentation: https://alembic.sqlalchemy.org/

Alembic is used to manage database schema changes.

#### Generate a Migration

Whenever SQLAlchemy models change:

```bash
alembic revision --autogenerate -m "describe the change"
```

This creates a migration script under:

```text
server/
└── alembic/
    └── versions/
        └── migration_file.py
```

Review the generated migration before applying it.

#### Apply Migrations

```bash
alembic upgrade head
```

This applies all pending migrations to the database configured in the environment.

#### Useful Commands

| Command | Purpose |
|---|---|
| `alembic revision --autogenerate -m "message"` | Generate migration |
| `alembic upgrade head` | Apply pending migrations |
| `alembic downgrade -1` | Roll back one migration |
| `alembic current` | Show current database revision |
| `alembic history` | View migration history |

#### Production Migration Workflow

1. Update SQLAlchemy models.
2. Generate the migration locally.
3. Review the generated migration file.
4. Commit the migration file to GitHub.
5. Set `ENVIRONMENT=production` and make sure the Prisma connection URL is loaded.
6. Apply the migration:

```bash
alembic upgrade head
```

**Important:** Do not generate migrations automatically in production. Generate and review them locally, then apply the existing migration to production.

---

### Environment Configuration

X-Poll uses separate environment configurations for local development and production.

#### Environment Files

```text
server/
├── .env.local
├── .env.prod
├── .gitignore
└── app/
```

#### Local Development — `.env.local`

```env
ENVIRONMENT=development
DATABASE_URL=postgresql+psycopg://localhost:5432/xpoll
JWT_SECRET_KEY=local-secret
JWT_ALGORITHM=HS256
```

#### Production — Render Environment Variables

```env
ENVIRONMENT=production
DATABASE_URL=postgresql+psycopg://...
JWT_SECRET_KEY=...
JWT_ALGORITHM=HS256
```

The application uses Pydantic Settings to load configuration.

`app/core/config.py`:

```python
import os

from pydantic_settings import (
    BaseSettings,
    SettingsConfigDict,
)

environment = os.getenv(
    "ENVIRONMENT",
    "development",
)

env_file = (
    ".env.prod"
    if environment == "production"
    else ".env.local"
)


class Config(BaseSettings):
    app_name: str = "X-Poll Server"
    debug: bool = True

    database_url: str
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"

    access_token_expire_minutes: int
    refresh_token_expire_days: int

    model_config = SettingsConfigDict(
        env_file=env_file,
        env_file_encoding="utf-8",
        extra="ignore",
    )


app_config = Config()
```

Environment variables supplied by the hosting platform take precedence over values in the selected environment file.

**Security:** Do not commit `.env.local` or `.env.prod` containing secrets to GitHub.

---

### Health Checks & Uptime Monitoring

X-Poll uses two external services for periodic requests and availability monitoring.

#### Health Check Endpoint

FastAPI exposes a health-check endpoint:

```python
@app.get("/healthz")
async def health_check():
    return {"status": "healthy"}
```

This endpoint provides a lightweight response to indicate that the application is responding.

#### cron-job.org

Website: https://cron-job.org/

**Purpose:** Sends scheduled requests to the backend.

Configuration:

```text
URL: https://your-api.onrender.com/healthz
Interval: Every 10 minutes
```

These requests generate inbound traffic and may help prevent Render Free from reaching its inactivity spin-down threshold.

#### UptimeRobot

Website: https://uptimerobot.com/

**Purpose:** Monitors whether the backend is available and sends alerts when it becomes unavailable.

Configuration:

| Setting | Value |
|---|---|
| Monitor Type | HTTP(s) |
| URL | `https://your-api.onrender.com/healthz` |
| Interval | 5 minutes |
| Expected Status | HTTP 200 |

**Do we need both?**

Not necessarily. UptimeRobot's monitoring requests also count as incoming traffic, so it may already keep the Render service active.

- cron-job.org: Scheduled requests.
- UptimeRobot: Availability monitoring and alerts.

Neither guarantees continuous uptime on Render Free.

---

### Local Development Setup

This section explains how to start the frontend and backend locally.

#### Prerequisites

Install the following:

- [Node.js](https://nodejs.org/)
- [Python](https://www.python.org/)
- [PostgreSQL](https://www.postgresql.org/) (only if running a local database)
- Git

#### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd x-poll
```

#### 2. Start the Backend

Navigate to the server directory:

```bash
cd server
```

Create and activate a virtual environment if one doesn't already exist:

```bash
python -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Make sure `.env.local` is configured.

Start FastAPI:

```bash
ENVIRONMENT=development python -m uvicorn app.main:app --reload --port 8000
```

Backend URL:

```text
http://localhost:8000
```

FastAPI Swagger documentation:

```text
http://localhost:8000/docs
```

#### 3. Start the Frontend

Open another terminal and navigate to the client directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Configure `client/.env.local`:

```env
BACKEND_URL=http://localhost:8000
```

Start Next.js:

```bash
npm run dev -- --port 8001
```

Frontend URL:

```text
http://localhost:8001
```

#### 4. Start Both Applications

The frontend and backend run independently in separate terminals.

| Application | Command | Port |
|---|---|---|
| Next.js | `npm run dev -- --port 8001` | 8001 |
| FastAPI | `ENVIRONMENT=development python -m uvicorn app.main:app --reload --port 8000` | 8000 |

Make sure the backend virtual environment is activated before starting FastAPI.

---

### Deployment Workflow

Both Vercel and Render are connected to GitHub and can automatically deploy changes when code is pushed to their configured branches.

#### Frontend Deployment

1. Make frontend changes.
2. Commit and push to GitHub.
3. Vercel detects the changes.
4. Vercel builds and deploys the Next.js application.
5. Verify the production frontend.

#### Backend Deployment

1. Make backend changes.
2. Update `requirements.txt` if dependencies change.
3. Commit and push to GitHub.
4. Render detects the changes.
5. Render installs dependencies and starts Uvicorn.
6. Verify the `/healthz` endpoint.

#### Database Schema Changes

Whenever SQLAlchemy models change:

```bash
# Generate migration
alembic revision --autogenerate -m "describe the change"

# Review the generated migration
```

Commit the migration:

```bash
git add alembic/versions/
git commit -m "Add database migration"
git push
```

Apply the migration to Prisma Postgres:

```bash
ENVIRONMENT=production alembic upgrade head
```

Make sure the production database connection is available to the process running Alembic.

---

### Important Infrastructure Notes

1. Never commit production database credentials or JWT secrets.
2. Always verify the database URL before applying migrations.
3. Review autogenerated Alembic migration scripts before applying them.
4. Avoid running migrations automatically during FastAPI application startup.
5. Scheduled health checks do not guarantee production-grade uptime.
6. Keep frontend and backend environment variables separate.
7. Configure database backups and periodically verify recovery options.
8. Review provider free-tier limits before increasing application traffic.

---

### Useful Links

| Platform / Documentation | Link |
|---|---|
| GitHub | https://github.com/ |
| Next.js | https://nextjs.org/docs |
| React | https://react.dev/ |
| TypeScript | https://www.typescriptlang.org/docs/ |
| Tailwind CSS | https://tailwindcss.com/docs |
| shadcn/ui | https://ui.shadcn.com/ |
| Redux Toolkit | https://redux-toolkit.js.org/ |
| RTK Query | https://redux-toolkit.js.org/rtk-query/overview |
| React Hook Form | https://react-hook-form.com/ |
| Zod | https://zod.dev/ |
| Dexie.js | https://dexie.org/ |
| Python | https://docs.python.org/ |
| FastAPI | https://fastapi.tiangolo.com/ |
| SQLAlchemy | https://docs.sqlalchemy.org/ |
| Alembic | https://alembic.sqlalchemy.org/ |
| Pydantic | https://docs.pydantic.dev/ |
| PostgreSQL | https://www.postgresql.org/docs/ |
| Psycopg | https://www.psycopg.org/psycopg3/docs/ |
| Vercel | https://vercel.com/ |
| Render | https://render.com/ |
| Prisma Postgres | https://www.prisma.io/postgres |
| cron-job.org | https://cron-job.org/ |
| UptimeRobot | https://uptimerobot.com/ |

---

**X-Poll — Full-stack polling application**