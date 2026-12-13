# Curious Minds

A responsive Next.js learning feed for discovering short, source-linked ideas across science, nature, technology, health, and the human mind.

The repository is an npm-workspaces monorepo containing the Next.js web app, an Expo React Native app, and shared cross-platform lesson contracts.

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
- Expo mobile app with feed, discovery, Saved, Liked, and profile screens
- Native anonymous persistence and GitHub sign-in through secure deep links

## Tech stack

- Next.js 16 with the App Router
- React 19
- TypeScript
- PostgreSQL 17
- `pg` connection pool
- Docker and Docker Compose
- Expo 58 / React Native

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
npm run dev:web
```

By default, local development uses the seed lessons in memory. To use a separately running PostgreSQL instance:

1. Copy `.env.example` to `.env.local`.
2. Set `LESSON_DATA_SOURCE=postgres`.
3. Configure `DATABASE_URL`.
4. Apply [db/migrations/001_lessons.sql](db/migrations/001_lessons.sql).
5. Apply every later file in `db/migrations`, including the Auth.js schema.

Then restart the development server.

Set `DATABASE_SSL=true` when the hosted PostgreSQL provider requires SSL.

## Run the mobile app

Start the web/API stack first:

```powershell
docker compose up -d
```

Create the mobile environment file:

```powershell
Copy-Item mobile\.env.example mobile\.env
```

Set `EXPO_PUBLIC_API_URL`:

- Android emulator: `http://10.0.2.2:3000`
- iOS simulator: `http://localhost:3000`
- Physical phone: your computer's LAN address, such as `http://192.168.1.20:3000`

Leave it empty only when using the expected simulator/emulator defaults:

```env
EXPO_PUBLIC_API_URL=
```

Start Expo from the repository root:

```powershell
npm run start:mobile
```

For reliable native testing on Windows:

```powershell
npm run start:mobile -- -- --lan --clear
```

Scan the QR code with Expo Go. The phone and PC must be on the same Wi-Fi network.

Find the PC's API address on Windows with:

```powershell
Get-NetIPAddress -AddressFamily IPv4 |
  Where-Object IPAddress -like '192.168.*' |
  Select-Object InterfaceAlias, IPAddress
```

Verify the API URL before opening Expo:

```powershell
curl.exe http://YOUR-PC-LAN-IP:3000/api/lessons
```

Expo native sessions use `expo-secure-store`. Expo web uses browser `localStorage` for local development. Never put private credentials in a variable named `EXPO_PUBLIC_*`, because Expo embeds those values into the mobile bundle.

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
| `EXPO_PUBLIC_API_URL` | Public API origin embedded in the Expo app |

For Docker Compose, the app service is always configured to use PostgreSQL.

## GitHub authentication

1. Create a GitHub OAuth app in **Settings > Developer settings > OAuth Apps**.
2. Configure it exactly as follows:

```text
Application name: Curious Minds
Homepage URL: http://localhost:3000
Authorization callback URL: http://localhost:3000/api/auth/callback/github
```

For mobile OAuth, add this second callback URL:

```text
http://localhost:3000/api/auth/mobile/callback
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
npm run dev:web
npm run build:web
npm run lint:web
npm run test:web
npm run test:e2e:web
npm run typecheck:mobile
npm run test:mobile
npm run export:mobile
```

Start Docker before running the Playwright suite:

```powershell
docker compose up -d
npm run test:e2e:web
```

Override the tested host with `PLAYWRIGHT_BASE_URL` when the app runs on another URL.

## Continuous integration

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs on pushes and pull requests for `main` and `master`. It verifies dependency installation, linting, unit tests, tracked migrations, a production build, and desktop/mobile Playwright flows.

Production hosting is intentionally provider-neutral for now. The Docker stack is ready to deploy once a platform and managed PostgreSQL provider are selected.

## Architecture

The repository is organized as a small npm workspace monorepo:

```text
web/
  src/app/           # Next.js routes
  src/features/      # Web feature modules
mobile/
  app/               # Expo Router tabs
  src/components/    # Native UI
  src/providers/     # Mobile app state
  src/lib/           # API and secure-session client
packages/
  shared/            # Lesson types and runtime validation
db/
  migrations/        # PostgreSQL schema
```

The web initial page is rendered by a Server Component. Expo uses the same lesson and interaction APIs, keeps session tokens in `expo-secure-store`, and merges anonymous mobile likes/saves after GitHub sign-in.

The Expo web development fallback stores only development session tokens in `localStorage`; native iOS and Android always use `expo-secure-store`.

## Database initialization

PostgreSQL initializes a new database from the files in `db/migrations`. A dedicated Compose migration runner records completed filenames in `schema_migrations` and skips them on subsequent starts. Migration SQL should still be idempotent during the initial Docker database bootstrap.

The same tracked runner can be executed against a production PostgreSQL connection by supplying `PGHOST`, `PGDATABASE`, `PGUSER`, and `PGPASSWORD`. Keep the current runner until a more advanced migration platform is required.

## Content sourcing

Content APIs are best used to discover and fact-check candidates, not to publish raw responses. Every imported card should pass through the draft workflow and become an original short summary linked to its source.

Recommended source APIs:

- [Wikimedia/MediaWiki](https://www.mediawiki.org/wiki/API:Main_page) for broad concepts and topic discovery. Content is usually CC BY-SA/GFDL, so attribution and licensing must travel with imported material.
- [NASA Open APIs](https://api.nasa.gov/) for astronomy, Earth science, and science imagery. A free API key is recommended for sustained use.
- [MedlinePlus Web Service](https://medlineplus.gov/about/developers/webservices/) for trusted health-topic discovery. It is free and does not require registration, but health cards still require editorial review.
- [OpenAlex](https://help.openalex.org/api/) for research topics and paper metadata. Use it to locate primary research, not to expose raw abstracts as lessons.
- [Crossref](https://www.crossref.org/documentation/retrieve-metadata/rest-api/) for DOI metadata and publication links. Prefer the polite API pool and identify the application with a contact email.
- [USGS APIs](https://www.usgs.gov/products/data-and-tools/apis) for earthquakes, water, maps, and geology.
- [NOAA data services](https://www.ncei.noaa.gov/support/access-data-service-api-user-documentation) for weather, ocean, and climate data.
- [GBIF](https://techdocs.gbif.org/en/openapi/) for species and biodiversity facts.

The machine-readable catalog is available at `GET /api/content-sources`.

Recommended curation pipeline:

1. Fetch a candidate and store `source_provider`, `source_document_id`, and source/license metadata.
2. Reject duplicates by source ID, URL, and normalized title.
3. Generate or write an original 25–40 second summary and takeaway.
4. Require source verification and editorial approval.
5. Save as `draft`; publish only after review.
6. Re-check health content and time-sensitive facts periodically.

The migrations add source metadata, twenty manually curated lessons beyond the original five, and longer summaries. Feed order is randomized on every request while rotating categories to avoid long runs of the same topic. Run:

```powershell
docker compose up -d --build
```

or rerun only migrations:

```powershell
docker compose run --rm migrate
```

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

## Mobile troubleshooting

### `Could not load lessons: Failed to fetch`

The Expo client cannot reach `EXPO_PUBLIC_API_URL`.

1. Confirm Docker is running and the API responds locally:

```powershell
curl.exe http://localhost:3000/api/health
curl.exe http://localhost:3000/api/lessons
```

2. Do not use `localhost` from a physical phone; `localhost` refers to the phone itself. Set the PC's LAN IP in `mobile\.env`:

```env
EXPO_PUBLIC_API_URL=http://192.168.8.2:3000
```

3. Verify the phone can reach the same URL:

```powershell
curl.exe http://192.168.8.2:3000/api/lessons
```

4. Keep the phone and PC on the same Wi-Fi network and allow port `3000` through the Windows firewall if prompted.

5. Restart Expo after changing `.env`, because Expo environment variables are embedded at startup:

```powershell
npm run start:mobile -- -- --lan --clear
```

### `ExpoSecureStore.default.getValueWithKeyAsync is not a function`

This occurs when running the Expo web target. The app now selects platform-specific storage automatically:

- Native iOS/Android: `expo-secure-store`
- Expo web: `localStorage`

Restart with cache cleared after updating:

```powershell
npm run start:mobile -- -- --clear
```

Use Expo Go’s native QR target on a phone when testing secure storage and OAuth.

### Expo is using the wrong port

If port `8081` is occupied, Expo selects another port. Stop previous Expo terminals and start one clean process:

```powershell
npm run start:mobile -- -- --lan --clear
```

## Roadmap

- User profile and account settings
- External educational content providers
- Personalized recommendations
- Offline mobile caching and push notifications
- Production hosting selection
