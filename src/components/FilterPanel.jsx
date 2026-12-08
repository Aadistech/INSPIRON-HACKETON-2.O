import { SlidersHorizontal, RotateCcw } from 'lucide-react';

export default function FilterPanel({
  filters,
  onFilterChange,
  onReset,
  locations,
  allSkills,
  sources = [],
  activeFilterCount,
}) {
  const handleSelectChange = (key) => (e) => {
    onFilterChange({ ...filters, [key]: e.target.value });
  };

  const toggleSkill = (skill) => {
    const exists = filters.skills.includes(skill);
    const nextSkills = exists
      ? filters.skills.filter((s) => s !== skill)
      : [...filters.skills, skill];
    onFilterChange({ ...filters, skills: nextSkills });
  };

  return (
    <aside className="filter-panel card" aria-label="Opportunity Filters">
      <div className="filter-panel__header">
        <div className="filter-panel__title-wrap">
          <SlidersHorizontal size={17} className="text-accent" />
          <h2 className="filter-panel__title">Filters</h2>
          {activeFilterCount > 0 && (
            <span className="filter-panel__count">{activeFilterCount}</span>
          )}
        </div>
        {activeFilterCount > 0 && (
          <button
            type="button"
            className="btn-link filter-panel__reset"
            onClick={onReset}
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="filter-group">
        <label htmlFor="filter-source" className="filter-label">
          Source Platform
        </label>
        <select
          id="filter-source"
          className="form-select"
          value={filters.source}
          onChange={handleSelectChange('source')}
        >
          <option value="all">All Platforms</option>
          {sources.map((src) => (
            <option key={src.name} value={src.name}>
              {src.displayName}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-type" className="filter-label">
          Opportunity Type
        </label>
        <select
          id="filter-type"
          className="form-select"
          value={filters.jobType}
          onChange={handleSelectChange('jobType')}
        >
          <option value="all">All Types</option>
          <option value="Internship">Internship</option>
          <option value="Full-Time">Full-Time Job</option>
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-location" className="filter-label">
          Location
        </label>
        <select
          id="filter-location"
          className="form-select"
          value={filters.location}
          onChange={handleSelectChange('location')}
        >
          <option value="all">All Locations</option>
          {locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label htmlFor="filter-compensation" className="filter-label">
          Stipend / Salary
        </label>
        <select
          id="filter-compensation"
          className="form-select"
          value={filters.compensation}
          onChange={handleSelectChange('compensation')}
        >
          <option value="all">Any Compensation</option>
          <option value="up-to-15k">Up to ₹15,000 / mo</option>
          <option value="15k-30k">₹15,000 – ₹30,000 / mo</option>
          <option value="30k+">₹30,000+ / mo</option>
          <option value="full-time">Full-Time CTC (₹8+ LPA)</option>
        </select>
      </div>

      <div className="filter-group">
        <span className="filter-label">Skills</span>
        <div className="skill-filter-chips">
          {allSkills.map((skill) => {
            const active = filters.skills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                className={`skill-chip ${active ? 'skill-chip--active' : ''}`}
                onClick={() => toggleSkill(skill)}
                aria-pressed={active}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
