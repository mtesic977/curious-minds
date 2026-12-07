BEGIN;

WITH new_lessons (
  category,
  read_time,
  title,
  summary,
  takeaway,
  source,
  source_url,
  accent,
  illustration,
  source_provider,
  source_document_id
) AS (
  VALUES
  (
    'Science', '18 sec read',
    'The Sun contains 99.8% of the solar system''s mass.',
    'Almost all the mass in our solar system belongs to the Sun; the planets, moons, asteroids, and dust share what remains.',
    'The solar system looks like a family of planets, but by mass it is overwhelmingly one star.',
    'NASA Science', 'https://science.nasa.gov/sun/facts/',
    '#b7ed64', 'orbit', 'NASA', 'sun-facts'
  ),
  (
    'Science', '20 sec read',
    'Lightning briefly heats air hotter than the Sun''s surface.',
    'A lightning channel can heat nearby air to around 50,000°F, causing it to expand explosively.',
    'That rapid expansion creates the shock wave we hear as thunder.',
    'NOAA JetStream',
    'https://www.noaa.gov/jetstream/lightning/sound-of-thunder',
    '#ffd47f', 'pulse', 'NOAA', 'sound-of-thunder'
  ),
  (
    'Science', '17 sec read',
    'Daylight is the Sun''s past, not its present.',
    'Sunlight takes about eight minutes and twenty seconds to cross the distance from the Sun to Earth.',
    'If the Sun vanished, Earth would continue receiving its old light for several more minutes.',
    'NASA Earth Facts', 'https://science.nasa.gov/earth/facts/',
    '#b7ed64', 'orbit', 'NASA', 'sun-distance'
  ),
  (
    'Nature', '18 sec read',
    'Octopuses have three hearts.',
    'Two hearts pump blood to the gills, while a third sends it to the rest of the body.',
    'The central heart actually stops beating when an octopus swims, which helps explain why crawling is more energy-efficient.',
    'Smithsonian Institution',
    'https://www.si.edu/es/object/8-mind-boggling-facts-about-octopus%3Ayt_qeP2uWZt3fg',
    '#a5d7ff', 'network', 'Smithsonian', 'giant-pacific-octopus'
  ),
  (
    'Nature', '16 sec read',
    'Honey bees can describe a route through a dance.',
    'A worker bee''s waggle dance communicates the direction and approximate distance of food relative to the Sun.',
    'The hive turns a body movement into a shared map.',
    'Smithsonian Institution',
    'https://www.si.edu/object/whats-the-waggle-dance-and-why-do-honey-bees-do-it%3Ayt_LU_KD1enR3Q',
    '#f6df73', 'network', 'Smithsonian', 'honey-bee-dance'
  ),
  (
    'Nature', '19 sec read',
    'The ocean absorbs most of Earth''s extra trapped heat.',
    'The ocean has absorbed more than 90% of the excess heat added to Earth''s climate system in recent decades.',
    'Ocean warming is therefore one of the clearest ways to measure long-term climate change.',
    'NOAA Climate.gov',
    'https://www.climate.gov/news-features/understanding-climate/climate-change-ocean-heat-content',
    '#80d9e8', 'leaf', 'NOAA', 'ocean-heat-content'
  ),
  (
    'Mind', '18 sec read',
    'Sleep helps the brain organize new memories.',
    'During sleep, the brain replays and strengthens patterns learned while awake, supporting memory and learning.',
    'A late study session may help less if it replaces the sleep needed to consolidate it.',
    'National Institute of Neurological Disorders and Stroke',
    'https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-understanding-sleep',
    '#c9b6ff', 'brain', 'NIH NINDS', 'brain-basics-sleep'
  ),
  (
    'Mind', '17 sec read',
    'The adult brain keeps changing with experience.',
    'Neural connections strengthen, weaken, and reorganize as people learn skills and adapt to their environment.',
    'Practice does more than store a fact; it repeatedly changes the network that retrieves and uses it.',
    'National Institute of Neurological Disorders and Stroke',
    'https://www.ninds.nih.gov/health-information/public-education/brain-basics',
    '#c9b6ff', 'brain', 'NIH NINDS', 'brain-basics'
  ),
  (
    'Technology', '18 sec read',
    'QR codes were created to track car parts.',
    'The QR code was developed in 1994 to label automotive components more efficiently than a traditional barcode.',
    'A tool designed for manufacturing later became a universal doorway between printed and digital information.',
    'DENSO WAVE', 'https://www.denso-wave.com/en/technology/vol1.html',
    '#ffbd8f', 'network', 'DENSO WAVE', 'qr-code-history'
  ),
  (
    'Technology', '20 sec read',
    'The first hard drive stored about 5 million characters.',
    'IBM introduced the 305 RAMAC in 1956; its hard-drive system held roughly 5 MB and occupied the space of large appliances.',
    'Storage went from a room-sized machine to pocket-sized devices while pursuing the same basic goal.',
    'IBM History', 'https://www.ibm.com/history/ramac',
    '#ffbd8f', 'network', 'IBM', 'ramac'
  ),
  (
    'Health', '17 sec read',
    'Activity can be accumulated in smaller blocks.',
    'For many adults, movement does not need to happen in one long workout; short active periods can contribute to weekly activity goals.',
    'A practical routine can be built from repeated small periods of movement.',
    'CDC Physical Activity',
    'https://www.cdc.gov/physical-activity/php/about/index.html',
    '#ffb6ca', 'pulse', 'CDC', 'physical-activity-about'
  ),
  (
    'Health', '18 sec read',
    'Sleep supports immunity, learning, and mood.',
    'Healthy sleep gives the brain and body time for essential maintenance that supports attention, emotional regulation, and immune function.',
    'Sleep is active biological work, not simply time when nothing happens.',
    'NHLBI', 'https://www.nhlbi.nih.gov/health/sleep/why-sleep-important',
    '#ffb6ca', 'brain', 'NIH NHLBI', 'why-sleep-important'
  )
)
INSERT INTO lessons (
  category,
  read_time,
  title,
  summary,
  takeaway,
  source,
  source_url,
  accent,
  illustration,
  status,
  published_at,
  source_provider,
  source_document_id,
  review_notes,
  reviewed_at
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
  illustration,
  'published',
  now(),
  source_provider,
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
