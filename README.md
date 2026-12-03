# Curious Minds

A responsive Next.js learning feed for discovering short, source-linked ideas across science, nature, technology, health, and the human mind.

## Features

- Vertical, snap-scrolling lesson feed
- Responsive phone, tablet, desktop, and landscape layouts
- Topic filters
- Like, save, share, and refresh interactions
- Verified-source links and short takeaways
- Typed `GET /api/lessons` endpoint
- PostgreSQL-backed content
- Dockerized Next.js and PostgreSQL stack
- Application and database health checks

## Tech stack

- Next.js 16 with the App Router
- React 19
- TypeScript
- PostgreSQL 17
- `pg` connection pool
- Docker and Docker Compose

## Quick start with Docker

### Requirements

- Docker Desktop for Windows
- Docker configured to use Linux containers

1. Start Docker Desktop and wait until its status shows that the engine is running.
2. Copy the environment template:

```powershell
Copy-Item .env.example .env
```

3. Replace the example `POSTGRES_PASSWORD` in `.env`.
4. Build and start the application:

```powershell
docker compose up --build -d
```

5. Open [http://localhost:3000](http://localhost:3000).

Check the services:

```powershell
docker compose ps
docker compose logs -f
```

Check the API:

```text
http://localhost:3000/api/health
http://localhost:3000/api/lessons
```

Stop the stack:

```powershell
docker compose down
```

To delete the local PostgreSQL data as well, intentionally run:

```powershell
docker compose down --volumes
```

## Run locally without Docker

Requirements:

- Node.js 20 or newer
- npm

Install and start:

```powershell
npm install
npm run dev
```

By default, local development uses the seed lessons in memory. To use a separately running PostgreSQL instance:

1. Copy `.env.example` to `.env.local`.
2. Set `LESSON_DATA_SOURCE=postgres`.
3. Configure `DATABASE_URL`.
4. Apply [db/migrations/001_lessons.sql](db/migrations/001_lessons.sql).

Then restart the development server.

Set `DATABASE_SSL=true` when the hosted PostgreSQL provider requires SSL.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `LESSON_DATA_SOURCE` | `local` uses seed content; `postgres` uses PostgreSQL |
| `DATABASE_URL` | PostgreSQL connection URL |
| `DATABASE_SSL` | Enables SSL for hosted PostgreSQL |
| `POSTGRES_DB` | Database created by Docker Compose |
| `POSTGRES_USER` | PostgreSQL user created by Docker Compose |
| `POSTGRES_PASSWORD` | PostgreSQL password; change the example value |
| `APP_PORT` | Host port exposed for the application; defaults to `3000` |

For Docker Compose, the app service is always configured to use PostgreSQL.

## Commands

```powershell
npm run dev
npm run build
npm start
npm run lint
```

## Architecture

The project uses a feature-first Next.js structure:

```text
src/
  app/
    api/
      health/
      lessons/
    layout.tsx
    page.tsx
  features/
    lessons/
      api/          # Browser-side API calls
      components/   # Feature UI components
      data/         # Local seed lessons
      hooks/        # Feed state and interactions
      services/     # Local and PostgreSQL data sources
      types.ts      # Domain types and runtime validation
  components/       # Shared UI primitives
```

The initial page is rendered by a Server Component. Client interactions live in a dedicated hook, while browser requests and server-only database access are kept in separate modules.

## Database initialization

PostgreSQL runs the SQL files mounted in `db/migrations` only when the data volume is first initialized. Five sample lessons are inserted into a new database.

Existing volumes are not automatically re-migrated. For schema changes, apply a new migration with your migration tool or reset development data with `docker compose down --volumes`.

## Docker troubleshooting

### `npipe:////./pipe/docker_engine` or “docker engine is not running”

The Docker CLI cannot reach the engine. Open Docker Desktop and wait for “Engine running”, then retry:

```powershell
docker info
docker compose up --build -d
```

If Docker Desktop is installed per user, it is normally at:

```powershell
C:\Users\<user>\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe
```

### Port 3000 is already in use

Set a different host port in `.env`:

```env
APP_PORT=3001
```

Then recreate the stack:

```powershell
docker compose up -d --build
```

## Roadmap

- Persistent likes and saved lessons
- User accounts and profiles
- External educational content providers
- Search and personalized recommendations
- Automated tests and CI
- Production migration runner
