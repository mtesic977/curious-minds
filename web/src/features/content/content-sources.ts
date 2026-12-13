export type ContentSource = {
  id: string;
  name: string;
  category: string;
  url: string;
  format: "JSON" | "XML" | "JSON/XML";
  apiKey: "none" | "optional" | "required";
  recommendedUse: string;
  caution: string;
};

export const contentSources: ContentSource[] = [
  {
    id: "wikimedia",
    name: "Wikimedia / MediaWiki",
    category: "General knowledge",
    url: "https://www.mediawiki.org/wiki/API:Main_page",
    format: "JSON",
    apiKey: "none",
    recommendedUse: "Topic discovery and structured article summaries.",
    caution: "Preserve CC BY-SA attribution and editorially verify facts.",
  },
  {
    id: "nasa",
    name: "NASA Open APIs",
    category: "Space and Earth science",
    url: "https://api.nasa.gov/",
    format: "JSON",
    apiKey: "required",
    recommendedUse: "APOD, astronomy, Earth science, and mission facts.",
    caution: "Cache responses and do not expose the API key to clients.",
  },
  {
    id: "medlineplus",
    name: "MedlinePlus Web Service",
    category: "Health",
    url: "https://medlineplus.gov/about/developers/webservices/",
    format: "XML",
    apiKey: "none",
    recommendedUse: "Trusted health-topic candidates and summaries.",
    caution: "Health cards require human review and should not become personalized advice.",
  },
  {
    id: "openalex",
    name: "OpenAlex",
    category: "Research",
    url: "https://help.openalex.org/api/",
    format: "JSON",
    apiKey: "optional",
    recommendedUse: "Trending research, topics, and paper discovery.",
    caution: "Use metadata to find primary sources; do not publish raw abstracts automatically.",
  },
  {
    id: "crossref",
    name: "Crossref REST API",
    category: "Research",
    url: "https://www.crossref.org/documentation/retrieve-metadata/rest-api/",
    format: "JSON",
    apiKey: "none",
    recommendedUse: "DOI metadata, publication dates, and source verification.",
    caution: "Use the polite pool and respect advertised rate limits.",
  },
  {
    id: "usgs",
    name: "USGS APIs",
    category: "Earth science",
    url: "https://www.usgs.gov/products/data-and-tools/apis",
    format: "JSON/XML",
    apiKey: "none",
    recommendedUse: "Earthquake, water, mapping, and geology datasets.",
    caution: "Translate measurements into context; do not imply real-time alerts.",
  },
  {
    id: "noaa",
    name: "NOAA Data Access",
    category: "Weather and climate",
    url: "https://www.ncei.noaa.gov/support/access-data-service-api-user-documentation",
    format: "JSON",
    apiKey: "none",
    recommendedUse: "Weather, climate, ocean, and historical observations.",
    caution: "Dataset units, periods, and coverage must be checked before summarizing.",
  },
  {
    id: "gbif",
    name: "GBIF API",
    category: "Nature and biodiversity",
    url: "https://techdocs.gbif.org/en/openapi/",
    format: "JSON",
    apiKey: "none",
    recommendedUse: "Species occurrence and biodiversity facts.",
    caution: "Occurrence records are not automatically suitable educational summaries.",
  },
];
