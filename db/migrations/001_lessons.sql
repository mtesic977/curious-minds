BEGIN;

CREATE TABLE IF NOT EXISTS lessons (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  category varchar(32) NOT NULL,
  read_time varchar(32) NOT NULL,
  title text NOT NULL,
  summary text NOT NULL,
  takeaway text NOT NULL,
  source text NOT NULL,
  source_url text NOT NULL,
  accent varchar(16) NOT NULL,
  illustration varchar(32) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lessons_category_check CHECK (
    category IN ('Science', 'Nature', 'Mind', 'Technology', 'Health')
  ),
  CONSTRAINT lessons_illustration_check CHECK (
    illustration IN ('orbit', 'leaf', 'brain', 'network', 'pulse')
  )
);

CREATE INDEX IF NOT EXISTS lessons_category_idx ON lessons (category);

INSERT INTO lessons (
  category,
  read_time,
  title,
  summary,
  takeaway,
  source,
  source_url,
  accent,
  illustration
)
SELECT
  category,
  read_time,
  title,
  summary,
  takeaway,
  source,
  source_url,
  accent,
  illustration
FROM (VALUES
  (
    'Science',
    '20 sec read',
    'A day on Venus is longer than its year.',
    'Venus takes 243 Earth days to rotate once, but only 225 Earth days to travel around the Sun.',
    'The planet finishes a whole orbit before one sunrise-to-sunrise rotation ends.',
    'NASA Solar System Exploration',
    'https://science.nasa.gov/venus/',
    '#b7ed64',
    'orbit'
  ),
  (
    'Nature',
    '15 sec read',
    'Trees can share carbon through fungal networks.',
    'Fine fungal threads connect with tree roots, helping exchange nutrients and chemical signals.',
    'A forest is not only a collection of trees—it is also a network of relationships.',
    'Smithsonian Magazine',
    'https://www.smithsonianmag.com/science-nature/the-whispering-trees-180968084/',
    '#a5d7ff',
    'leaf'
  ),
  (
    'Mind',
    '18 sec read',
    'Your brain predicts the world before you notice it.',
    'The brain constantly combines past experience with incoming signals to anticipate what should happen next.',
    'This prediction process is one reason you can react quickly—or miss something unexpected.',
    'National Institute of Mental Health',
    'https://www.nimh.nih.gov/health/educational-resources/brain-basics',
    '#c9b6ff',
    'brain'
  ),
  (
    'Technology',
    '20 sec read',
    'The first computer “bug” was literally an insect.',
    'In 1947, engineers found a moth stuck in a relay of the Harvard Mark II computer and taped it into their logbook.',
    'The word “bug” predates computers, but the famous moth made the idea memorable.',
    'National Museum of American History',
    'https://americanhistory.si.edu/collections/search/object/nmah_334663',
    '#ffbd8f',
    'network'
  ),
  (
    'Health',
    '15 sec read',
    'A short walk can help shift your focus.',
    'Gentle physical activity can support mood, attention, and creativity—sometimes in just a brief session.',
    'When your thinking feels stuck, changing your physical state can help reset it.',
    'MedlinePlus',
    'https://medlineplus.gov/benefitsofexercise.html',
    '#ffb6ca',
    'pulse'
  )
) AS seed (
  category,
  read_time,
  title,
  summary,
  takeaway,
  source,
  source_url,
  accent,
  illustration
)
WHERE NOT EXISTS (SELECT 1 FROM lessons);

COMMIT;
