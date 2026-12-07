BEGIN;

ALTER TABLE lessons
  ADD COLUMN IF NOT EXISTS source_provider text,
  ADD COLUMN IF NOT EXISTS source_document_id text,
  ADD COLUMN IF NOT EXISTS source_license text,
  ADD COLUMN IF NOT EXISTS review_notes text,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;

UPDATE lessons
SET
  source_provider = COALESCE(source_provider, source),
  review_notes = COALESCE(review_notes, 'Manually curated from the linked primary or trusted source.'),
  reviewed_at = COALESCE(reviewed_at, created_at)
WHERE status = 'published';

CREATE INDEX IF NOT EXISTS lessons_source_document_idx
  ON lessons (source_provider, source_document_id)
  WHERE source_document_id IS NOT NULL;

COMMIT;
