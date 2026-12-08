import { Search, X } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search by job title, company, or skill...',
  showButton = false,
  buttonLabel = 'Search',
  size = 'md',
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <form
      className={`search-bar search-bar--${size}`}
      onSubmit={handleFormSubmit}
      role="search"
    >
      <Search className="search-bar__icon" size={18} aria-hidden="true" />
      <input
        type="text"
        className="search-bar__input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
          title="Clear search"
        >
          <X size={15} />
        </button>
      )}
      {showButton && (
        <button type="submit" className="btn btn--primary search-bar__btn">
          {buttonLabel}
        </button>
      )}
    </form>
  );
}
