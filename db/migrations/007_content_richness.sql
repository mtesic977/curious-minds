BEGIN;

UPDATE lessons
SET
  read_time = '30 sec read',
  summary = 'Venus takes 243 Earth days to rotate once on its axis, but only 225 Earth days to orbit the Sun. That unusual combination means a sidereal day on Venus is longer than a full Venusian year.',
  takeaway = 'This happens because Venus rotates extremely slowly and in the opposite direction to most planets. Its calendar and day length therefore behave very differently from Earth''s.'
WHERE title = 'A day on Venus is longer than its year.';

UPDATE lessons
SET
  read_time = '30 sec read',
  summary = 'Fine fungal threads connect with many tree roots and can carry nutrients, water, and chemical signals between organisms. These underground relationships can influence how a forest responds to stress.',
  takeaway = 'A forest is not simply a collection of individual trees. Below the surface, roots and fungi form a living network of cooperation and competition.'
WHERE title = 'Trees can share carbon through fungal networks.';

UPDATE lessons
SET
  read_time = '30 sec read',
  summary = 'The brain combines incoming sensory signals with prior experience to predict what is likely to happen next. These predictions help you read, move, and react without consciously processing every detail.',
  takeaway = 'Prediction is useful and fast, but it can also cause errors: the brain sometimes fills in what it expects instead of what is actually there.'
WHERE title = 'Your brain predicts the world before you notice it.';

UPDATE lessons
SET
  read_time = '30 sec read',
  summary = 'In 1947, engineers at Harvard found a moth caught in a relay of the Mark II computer and taped it into the machine''s logbook. The word “bug” was already used for technical faults, but this insect made the expression unforgettable.',
  takeaway = 'A memorable story can shape the language of an entire field, even when the term itself began much earlier.'
WHERE title = 'The first computer “bug” was literally an insect.';

UPDATE lessons
SET
  read_time = '30 sec read',
  summary = 'A short, gentle walk can support attention, mood, creativity, and circulation. Movement changes several body systems at once, which can help a tired or distracted mind recover.',
  takeaway = 'You do not always need a long workout to change your mental state. A small physical reset can be a useful starting point.'
WHERE title = 'A short walk can help shift your focus.';

WITH new_lessons (
  category, read_time, title, summary, takeaway, source, source_url,
  accent, illustration, source_provider, source_document_id
) AS (
  VALUES
  (
    'Science', '30 sec read',
    'The Moon is slowly moving away from Earth.',
    'Laser measurements show the Moon moves away from Earth by roughly 3.8 centimeters per year. The same tidal interactions that move the Moon outward also gradually slow Earth''s rotation.',
    'Small changes measured across years reveal that the Earth-Moon system has always been evolving.',
    'NASA Moon Facts', 'https://science.nasa.gov/moon/facts/',
    '#b7ed64', 'orbit', 'NASA', 'moon-moving-away'
  ),
  (
    'Science', '30 sec read',
    'Earthquakes are measured in more than one way.',
    'Magnitude describes the energy released at an earthquake''s source, while intensity describes how strongly shaking is felt in different places. The same earthquake therefore has one magnitude but many local intensities.',
    'A single scientific number cannot tell the whole story of an earthquake because distance, geology, and building design affect the experience.',
    'USGS', 'https://www.usgs.gov/programs/earthquake-hazards/science/earthquake-magnitude-intensity',
    '#c9e67f', 'pulse', 'USGS', 'earthquake-magnitude-intensity'
  ),
  (
    'Science', '30 sec read',
    'Mars has sunsets that can look blue.',
    'Fine dust in the Martian atmosphere scatters light differently from Earth''s air. Around the setting Sun, the sky can produce a pale blue region even though daytime skies on Mars often look reddish.',
    'Color is not only a property of an object. It also depends on the atmosphere and particles light travels through.',
    'NASA Mars Facts', 'https://science.nasa.gov/mars/facts/',
    '#c9e67f', 'orbit', 'NASA', 'mars-blue-sunsets'
  ),
  (
    'Nature', '30 sec read',
    'Corals are animals that build entire habitats.',
    'A coral reef begins with colonies of tiny animals called polyps. Many polyps build hard skeletons and support algae inside their tissues, creating structures that shelter immense biodiversity.',
    'A reef is both a living community and a landscape that animals construct over long periods of time.',
    'NOAA Ocean Service', 'https://oceanservice.noaa.gov/facts/coral.html',
    '#83d8c5', 'leaf', 'NOAA', 'coral-animals'
  ),
  (
    'Nature', '30 sec read',
    'Redwoods can capture water directly from fog.',
    'Coast redwood canopies intercept moisture from fog, allowing droplets to drip to the forest floor. This process can supplement water during California''s dry season.',
    'A tree can shape its own microclimate by turning passing air and fog into usable water below.',
    'National Park Service', 'https://www.nps.gov/redw/learn/nature/redwood-forest.htm',
    '#91d6a1', 'leaf', 'US NPS', 'redwood-fog'
  ),
  (
    'Mind', '30 sec read',
    'Memories are reconstructed, not replayed perfectly.',
    'Remembering is an active process: the brain rebuilds details using stored information, context, and expectation. Each recall can therefore be influenced by what you know or feel now.',
    'Memory is best understood as a useful reconstruction rather than a flawless recording of the past.',
    'NINDS Brain Basics', 'https://www.ninds.nih.gov/health-information/public-education/brain-basics',
    '#c9b6ff', 'brain', 'NIH NINDS', 'memory-reconstruction'
  ),
  (
    'Technology', '30 sec read',
    'The web began as a way to connect research documents.',
    'In 1989, Tim Berners-Lee proposed a system for linking information across computers at CERN. The early web focused on shared documents before it grew into today''s global application platform.',
    'A simple idea—one document linking to another—eventually transformed communication, commerce, education, and entertainment.',
    'CERN', 'https://home.cern/science/computing/the-birth-of-the-web/',
    '#ffbd8f', 'network', 'CERN', 'birth-of-the-web'
  ),
  (
    'Health', '30 sec read',
    'Consistent sleep timing supports the body clock.',
    'Going to bed and waking at similar times helps align the circadian rhythm, the internal system that coordinates sleepiness, alertness, hormones, and temperature.',
    'A stable schedule gives the body reliable cues, often making sleep feel easier than simply aiming for an occasional long rest.',
    'CDC Sleep', 'https://www.cdc.gov/sleep/about/index.html',
    '#ffb6ca', 'pulse', 'CDC', 'sleep-timing'
  )
)
INSERT INTO lessons (
  category, read_time, title, summary, takeaway, source, source_url,
  accent, illustration, status, published_at, source_provider,
  source_document_id, review_notes, reviewed_at
)
SELECT
  category, read_time, title, summary, takeaway, source, source_url,
  accent, illustration, 'published', now(), source_provider,
  source_document_id,
  'Manually curated and paraphrased from the linked source; verify again before future edits.',
  now()
FROM new_lessons
WHERE NOT EXISTS (
  SELECT 1
  FROM lessons existing
  WHERE existing.source_provider = new_lessons.source_provider
    AND existing.source_document_id = new_lessons.source_document_id
);

COMMIT;
