#!/bin/sh
set -eu

psql --set ON_ERROR_STOP=1 <<'SQL'
CREATE TABLE IF NOT EXISTS schema_migrations (
  name text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
SQL

for migration in /migrations/*.sql; do
  name="$(basename "$migration")"
  applied="$(psql -tA --set ON_ERROR_STOP=1 -c "SELECT 1 FROM schema_migrations WHERE name = '$name'")"

  if [ "$applied" = "1" ]; then
    echo "Skipping $name (already applied)"
    continue
  fi

  echo "Applying $name"
  psql --set ON_ERROR_STOP=1 --file "$migration"
  psql --set ON_ERROR_STOP=1 -v migration_name="$name" <<'SQL'
INSERT INTO schema_migrations (name) VALUES (:'migration_name')
ON CONFLICT (name) DO NOTHING;
SQL
done
