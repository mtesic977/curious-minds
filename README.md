# Curious Minds

A Next.js and TypeScript web experience for exploring short, source-linked lessons in a vertically scrolling feed.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open [http://localhost:3000](http://localhost:3000).

## Docker

Docker Desktop for Windows with Linux containers is required.

1. Copy `.env.example` to `.env`.
2. Replace the example PostgreSQL password in `.env`.
3. From PowerShell, run:

```powershell
docker compose up --build -d
```

4. Open [http://localhost:3000](http://localhost:3000).
5. View status and logs with:

```powershell
docker compose ps
docker compose logs -f
```

Stop the stack with `docker compose down`. Add `--volumes` only when you intentionally want to delete the local PostgreSQL data.

SQL files in `db/migrations` are automatically executed by PostgreSQL when the data volume is initialized. Existing databases are not automatically re-seeded or migrated by restarting the container.

After Node.js is installed, run `npm install` once and commit the generated `package-lock.json`. Replace the Dockerfile's dependency installation with `npm ci` afterward for fully reproducible builds.

## PostgreSQL

PostgreSQL is recommended because lessons and future users, likes, and saved items have clear relationships and benefit from constraints.

1. Copy `.env.example` to `.env.local`.
2. Create a database named `curious_minds`.
3. Apply `db/migrations/001_lessons.sql` using `psql` or a database migration tool.
4. Set `LESSON_DATA_SOURCE=postgres` and configure `DATABASE_URL`.
5. Set `DATABASE_SSL=true` when required by the hosting provider.

Keep `LESSON_DATA_SOURCE=local` during early UI development. Invalid PostgreSQL mode or connection configuration fails explicitly instead of silently falling back.

## Architecture

The app uses a feature-first structure designed for Next.js:

- `src/app`: routes, layouts, and API route handlers
- `src/features/lessons/components`: feature-specific presentation components
- `src/features/lessons/hooks`: client feed state and interactions
- `src/features/lessons/api`: browser-side calls to application API routes
- `src/features/lessons/services`: local and PostgreSQL data-access implementations
- `src/features/lessons/data`: local seed content
- `src/features/lessons/types.ts`: domain types and runtime response validation

`GET /api/lessons` is the public lesson API. The initial page is rendered by a Server Component, while the client can refresh through the API. Replace `LocalLessonService` with a remote API or database implementation when the production data source is ready.
