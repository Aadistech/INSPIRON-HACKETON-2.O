import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Filter,
  RefreshCw,
  SearchX,
  Briefcase,
  Globe,
  ExternalLink,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import { EXTERNAL_SOURCES } from '../data/jobs';
import SearchBar from '../components/SearchBar';
import FilterPanel from '../components/FilterPanel';
import JobCard from '../components/JobCard';

const DEFAULT_FILTERS = {
  jobType: 'all',
  location: 'all',
  compensation: 'all',
  source: 'all',
  skills: [],
};

export default function BrowseJobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { jobs, jobsLoading, jobsError, loadJobs } = useCareer();

  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    jobType: searchParams.get('type') || 'all',
    source: searchParams.get('source') || 'all',
  }));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync URL query params if navigated from Landing Page or Dashboard links
  useEffect(() => {
    const q = searchParams.get('q') || '';
    const type = searchParams.get('type') || 'all';
    const source = searchParams.get('source') || 'all';
    setSearchQuery(q);
    setFilters((prev) => ({ ...prev, jobType: type, source }));
  }, [searchParams]);

  const locations = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.location))).sort(),
    [jobs]
  );

  const allSkills = useMemo(() => {
    const counts = new Map();
    jobs.forEach((job) => {
      job.skills.forEach((skill) => {
        counts.set(skill, (counts.get(skill) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14)
      .map(([skill]) => skill);
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesQuery =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.company.toLowerCase().includes(q) ||
        job.skills.some((s) => s.toLowerCase().includes(q));

      const matchesType =
        filters.jobType === 'all' || job.jobType === filters.jobType;

      const matchesLocation =
        filters.location === 'all' || job.location === filters.location;

      const matchesSource =
        filters.source === 'all' || job.sourceName === filters.source;

      let matchesComp = true;
      if (filters.compensation === 'up-to-15k') {
        matchesComp = job.jobType === 'Internship' && job.stipendNumeric <= 15000;
      } else if (filters.compensation === '15k-30k') {
        matchesComp =
          job.jobType === 'Internship' &&
          job.stipendNumeric > 15000 &&
          job.stipendNumeric <= 30000;
      } else if (filters.compensation === '30k+') {
        matchesComp = job.jobType === 'Internship' && job.stipendNumeric > 30000;
      } else if (filters.compensation === 'full-time') {
        matchesComp = job.jobType === 'Full-Time';
      }

      const matchesSkills =
        filters.skills.length === 0 ||
        filters.skills.every((selectedSkill) =>
          job.skills.some(
            (jobSkill) => jobSkill.toLowerCase() === selectedSkill.toLowerCase()
          )
        );

      return (
        matchesQuery &&
        matchesType &&
        matchesLocation &&
        matchesSource &&
        matchesComp &&
        matchesSkills
      );
    });
  }, [jobs, searchQuery, filters]);

  const activeFilterCount =
    (filters.jobType !== 'all' ? 1 : 0) +
    (filters.location !== 'all' ? 1 : 0) +
    (filters.source !== 'all' ? 1 : 0) +
    (filters.compensation !== 'all' ? 1 : 0) +
    filters.skills.length;

  const handleResetAll = () => {
    setSearchQuery('');
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Browse Jobs &amp; Internships</h1>
          <p className="text-muted">
            Discover verified opportunities, filter by stipend or skills, and apply on
            official external portals.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--ghost mobile-filter-toggle"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
        >
          <Filter size={16} />
          <span>
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </span>
        </button>
      </div>

      <div className="browse-search-row">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by job title, company name, or skill (e.g. React, NovaPay, Python)..."
        />
      </div>

      <div className="source-tabs" role="region" aria-label="Filter by source platform">
        <button
          type="button"
          className={`source-tab ${filters.source === 'all' ? 'source-tab--active' : ''}`}
          onClick={() => setFilters((prev) => ({ ...prev, source: 'all' }))}
        >
          <Globe size={14} />
          <span>All Sources ({jobs.length})</span>
        </button>

        {EXTERNAL_SOURCES.map((src) => {
          const count = jobs.filter((j) => j.sourceName === src.name).length;
          const isActive = filters.source === src.name;
          return (
            <div key={src.name} className="source-tab-group">
              <button
                type="button"
                className={`source-tab ${isActive ? 'source-tab--active' : ''}`}
                onClick={() => setFilters((prev) => ({ ...prev, source: src.name }))}
              >
                <span>
                  {src.displayName} ({count})
                </span>
              </button>
              {src.name !== 'CareerConnect' && (
                <a
                  href={src.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="source-tab-ext"
                  title={`Visit ${src.displayName} (${src.website})`}
                  aria-label={`Visit ${src.displayName}`}
                >
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          );
        })}
      </div>

      <div className="browse-layout">
        <div
          className={`browse-sidebar ${
            mobileFiltersOpen ? 'browse-sidebar--open' : ''
          }`}
        >
          <FilterPanel
            filters={filters}
            onFilterChange={setFilters}
            onReset={handleResetAll}
            locations={locations}
            allSkills={allSkills}
            sources={EXTERNAL_SOURCES}
            activeFilterCount={activeFilterCount}
          />
        </div>

        <div className="browse-results">
          <div className="results-bar">
            <p className="results-bar__count">
              <Briefcase size={15} />
              <span>
                Showing <strong>{filteredJobs.length}</strong> of{' '}
                <strong>{jobs.length}</strong> opportunities
              </span>
            </p>

            {(searchQuery || activeFilterCount > 0) && (
              <button
                type="button"
                className="btn-link"
                onClick={handleResetAll}
              >
                Clear all filters
              </button>
            )}
          </div>

          {jobsLoading ? (
            <div className="jobs-grid" aria-busy="true" aria-label="Loading opportunities">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="skeleton-card card">
                  <div className="skeleton-line skeleton-line--lg" />
                  <div className="skeleton-line skeleton-line--md" />
                  <div className="skeleton-line skeleton-line--full" />
                  <div className="skeleton-line skeleton-line--sm" />
                </div>
              ))}
            </div>
          ) : jobsError ? (
            <div className="state-card card state-card--error">
              <AlertCircle size={36} />
              <h3>Could not load opportunities</h3>
              <p>{jobsError}</p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => loadJobs()}
              >
                <RefreshCw size={16} />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="state-card card">
              <SearchX size={38} className="text-muted" />
              <h3>No matching opportunities found</h3>
              <p>
                Try adjusting your search keywords, stipend bracket, or skill filters to see
                more roles.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleResetAll}
              >
                Reset Search &amp; Filters
              </button>
            </div>
          ) : (
            <div className="jobs-grid">
              {filteredJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
