/**
 * Registry of external job and internship source platforms.
 *
 * Integration policy:
 * - No unauthorized web scraping or anti-bot circumvention is performed.
 * - Prosple provides partner-only GraphQL/RSS feeds (requires partner credentials).
 * - Internshala and MyInternships do not expose open public developer APIs.
 * - Listings are managed via authorized administrator entry or future partner adapters,
 *   preserving original source attribution and external URLs.
 */
const SUPPORTED_SOURCES = [
  {
    name: 'Prosple',
    displayName: 'Prosple India',
    website: 'https://in.prosple.com/',
    focus: 'Graduate jobs, internships, and early-career recruitment opportunities',
    integrationMode: 'partner-adapter-ready / admin-curated',
    publicApiAvailable: false,
    notes: 'Prosple offers partner-gated GraphQL/RSS feeds for authorized partners; manual admin entry used until partner credentials are configured.',
  },
  {
    name: 'Internshala',
    displayName: 'Internshala',
    website: 'https://internshala.com/internships/internship-in-mumbai/',
    focus: 'Internship listings, Mumbai-based internships, work-from-home, and student roles',
    integrationMode: 'admin-curated',
    publicApiAvailable: false,
    notes: 'No open public developer API; opportunities are curated by administrators with source attribution.',
  },
  {
    name: 'MyInternships',
    displayName: 'MyInternships',
    website: 'https://myinternships.in/',
    focus: 'Student internship discovery and graduate opportunities across India',
    integrationMode: 'admin-curated',
    publicApiAvailable: false,
    notes: 'No open public developer API; opportunities are curated by administrators with source attribution.',
  },
  {
    name: 'CareerConnect',
    displayName: 'CareerConnect Direct',
    website: 'https://example.com/careerconnect-direct',
    focus: 'Direct campus and partner opportunities managed inside CareerConnect',
    integrationMode: 'internal-admin',
    publicApiAvailable: true,
    notes: 'Managed directly by CareerConnect administrators.',
  },
];

const SOURCE_NAMES = SUPPORTED_SOURCES.map((s) => s.name);

const SOURCE_WEBSITE_MAP = SUPPORTED_SOURCES.reduce((acc, source) => {
  acc[source.name] = source.website;
  return acc;
}, {});

module.exports = {
  SUPPORTED_SOURCES,
  SOURCE_NAMES,
  SOURCE_WEBSITE_MAP,
};
