BEGIN;

ALTER TABLE lessons
  ADD COLUMN IF NOT EXISTS status varchar(16) NOT NULL DEFAULT 'published',
  ADD COLUMN IF NOT EXISTS published_at timestamptz,
  ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS updated_by uuid REFERENCES users(id) ON DELETE SET NULL;

UPDATE lessons
SET published_at = created_at
WHERE status = 'published' AND published_at IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'lessons_status_check'
  ) THEN
    ALTER TABLE lessons
      ADD CONSTRAINT lessons_status_check CHECK (status IN ('draft', 'published'));
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS lessons_status_published_idx
  ON lessons (status, published_at DESC);

COMMIT;
