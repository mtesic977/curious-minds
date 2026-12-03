# Curious Minds

A responsive Next.js learning feed for discovering short, source-linked ideas across science, nature, technology, health, and the human mind.

## Features

- Vertical, snap-scrolling lesson feed
- Responsive phone, tablet, desktop, and landscape layouts
- Topic filters
- Text search across titles, summaries, takeaways, categories, and sources
- Composable URL filters for saved, liked, category, and search views
- Like, save, share, and refresh interactions
- Dedicated saved-lessons view and shareable `?view=saved` URL
- Anonymous likes and saves persisted in PostgreSQL across reloads
- Verified-source links and short takeaways
- Typed `GET /api/lessons` endpoint
- PostgreSQL-backed content
- Dockerized Next.js and PostgreSQL stack
- Application and database health checks
- GitHub sign-in through Auth.js
- Automatic migration of anonymous likes and saves into the authenticated account
- GitHub Actions CI for linting, unit tests, migrations, builds, and browser tests
- Protected lesson administration for creating, editing, drafting, and publishing content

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
http://localhost:3000/api/auth/providers
http://localhost:3000/api/auth/session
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
5. Apply every later file in `db/migrations`, including the Auth.js schema.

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
| `COOKIE_SECURE` | Send the anonymous session cookie only over HTTPS |
| `AUTH_SECRET` | Auth.js encryption/signing secret |
| `AUTH_URL` | Canonical application URL used by Auth.js |
| `AUTH_GITHUB_ID` | GitHub OAuth application client ID |
| `AUTH_GITHUB_SECRET` | GitHub OAuth application client secret |
| `ADMIN_EMAILS` | Comma-separated account emails allowed to access lesson administration |

For Docker Compose, the app service is always configured to use PostgreSQL.

## GitHub authentication

1. Create a GitHub OAuth app in **Settings > Developer settings > OAuth Apps**.
2. Configure it exactly as follows:

```text
Application name: Curious Minds
Homepage URL: http://localhost:3000
Authorization callback URL: http://localhost:3000/api/auth/callback/github
```

3. Copy the client ID and generate a client secret.
4. Set these values in `.env`:

```env
AUTH_URL=http://localhost:3000
AUTH_SECRET=<a-long-random-secret>
AUTH_GITHUB_ID=<github-client-id>
AUTH_GITHUB_SECRET=<github-client-secret>
```

5. Generate a random Auth.js secret in PowerShell:

```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
[Convert]::ToBase64String($bytes)
```

6. Recreate the app so Compose loads the updated variables:

```powershell
docker compose up --build -d
```

7. Open http://localhost:3000 and select **Sign in**.

GitHub sign-in is optional. Without GitHub credentials, anonymous browsing, likes, and saves continue to work. On the first authenticated interaction, the browser's anonymous likes and saves are merged transactionally into the signed-in PostgreSQL account.

For production, create a separate OAuth app or add the production callback URL:

```text
https://your-domain.example/api/auth/callback/github
```

Also set `AUTH_URL` to the production origin and `COOKIE_SECURE=true`.

## Lesson administration

Set `ADMIN_EMAILS` to the GitHub email address that should curate content:

```env
ADMIN_EMAILS=you@example.com
```

Sign in with GitHub, open the account menu, and select **Manage lessons**, or visit:

```text
http://localhost:3000/admin/lessons
```

The route and API return 404 unless the authenticated email is in `ADMIN_EMAILS`. Lessons can be saved as drafts without appearing in the public feed, then published after review. Only manually curated source links using HTTPS are accepted.

## Commands

```powershell
npm run dev
npm run build
npm start
npm run lint
npm test
npm run test:e2e
```

Start Docker before running the Playwright suite:

```powershell
docker compose up -d
npm run test:e2e
```

Override the tested host with `PLAYWRIGHT_BASE_URL` when the app runs on another URL.

## Continuous integration

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs on pushes and pull requests for `main` and `master`. It verifies dependency installation, linting, unit tests, tracked migrations, a production build, and desktop/mobile Playwright flows.

Production hosting is intentionally provider-neutral for now. The Docker stack is ready to deploy once a platform and managed PostgreSQL provider are selected.

## Architecture

The project uses a feature-first Next.js structure:

```text
src/
  app/
    api/
      health/
      interactions/
      admin/
      lessons/
      auth/
    layout.tsx
    page.tsx
  features/
    auth/           # Client session provider
    lessons/
      api/          # Browser-side API calls
      components/   # Feature UI components
      data/         # Local seed lessons
      hooks/        # Feed state and interactions
      services/     # Local and PostgreSQL data sources
      server/       # Anonymous-session helpers
      types.ts      # Domain types and runtime validation
  components/       # Shared UI primitives
  lib/              # Auth.js and database configuration
  types/            # Module type augmentation
```

The initial page is rendered by a Server Component. Client interactions live in a dedicated hook, while browser requests and server-only database access are kept in separate modules.

## Database initialization

PostgreSQL initializes a new database from the files in `db/migrations`. A dedicated Compose migration runner records completed filenames in `schema_migrations` and skips them on subsequent starts. Migration SQL should still be idempotent during the initial Docker database bootstrap.

The same tracked runner can be executed against a production PostgreSQL connection by supplying `PGHOST`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD`. Keep the current runner until a more advanced migration platform is required.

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

### GitHub says the `redirect_uri` is not associated with this application

The GitHub OAuth callback registered in the OAuth app does not match the URL generated by Auth.js.

Verify the app reports the expected callback:

```powershell
curl.exe http://localhost:3000/api/auth/providers
```

For local development, `callbackUrl` must be:

```text
http://localhost:3000/api/auth/callback/github
```

Add that exact value to **Authorization callback URL** in the GitHub OAuth app settings, including the complete `/api/auth/callback/github` path. Do not substitute `127.0.0.1` for `localhost`; the scheme, host, port, and path must match `AUTH_URL`.

After changing GitHub settings, retry sign-in. After changing `.env`, recreate the app container:

```powershell
docker compose up --build -d
```

## Roadmap

- User profile and account settings
- External educational content providers
- Search and personalized recommendations
- Continuous integration
- Production migration runner
