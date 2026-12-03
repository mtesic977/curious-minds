BEGIN;

CREATE TABLE IF NOT EXISTS lesson_interactions (
  session_hash char(64) NOT NULL,
  lesson_id integer NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  liked boolean NOT NULL DEFAULT false,
  saved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (session_hash, lesson_id)
);

CREATE INDEX IF NOT EXISTS lesson_interactions_session_idx
  ON lesson_interactions (session_hash);

COMMIT;
