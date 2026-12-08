import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  ClipboardList,
  Bookmark,
  User,
  Home,
  BriefcaseBusiness,
  X,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/jobs', label: 'Browse Jobs', icon: Compass },
  { to: '/applications', label: 'Application Tracker', icon: ClipboardList, badgeKey: 'applicationsTracked' },
  { to: '/saved', label: 'Saved Opportunities', icon: Bookmark, badgeKey: 'savedCount' },
  { to: '/profile', label: 'Student Profile', icon: User },
];

export default function Sidebar({ isOpen, onClose }) {
  const { stats } = useCareer();

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}
        aria-label="Portal sidebar navigation"
      >
        <div className="sidebar__header">
          <Link to="/" className="brand-logo" onClick={onClose}>
            <span className="brand-logo__mark">
              <BriefcaseBusiness size={20} />
            </span>
            <span className="brand-logo__text brand-logo__text--light">
              Career<strong>Connect</strong>
            </span>
          </Link>

          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar__nav">
          <p className="sidebar__section-label">Student Portal</p>
          {NAV_ITEMS.map(({ to, label, icon: Icon, badgeKey }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
            >
              <Icon size={18} aria-hidden="true" />
              <span className="sidebar__link-text">{label}</span>
              {badgeKey && (
                <span className="sidebar__badge">{stats[badgeKey]}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <Link to="/" className="sidebar__home-link" onClick={onClose}>
            <Home size={16} />
            <span>Back to Landing Page</span>
          </Link>
          <p className="sidebar__hint">
            Demo mode • Saved data persists locally in your browser.
          </p>
        </div>
      </aside>
    </>
  );
}
