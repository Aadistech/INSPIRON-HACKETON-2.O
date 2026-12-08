import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  ClipboardList,
  Bookmark,
  User,
  Home,
  BriefcaseBusiness,
  X,
  LogOut,
  FileText,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/jobs', label: 'Browse Jobs', icon: Compass },
  { to: '/applications', label: 'Application Tracker', icon: ClipboardList, badgeKey: 'applicationsTracked' },
  { to: '/saved', label: 'Saved Opportunities', icon: Bookmark, badgeKey: 'savedCount' },
  { to: '/resume-builder', label: 'ATS Resume Builder', icon: FileText },
  { to: '/profile', label: 'Student Profile', icon: User },
];

export default function Sidebar({ isOpen, onClose }) {
  const { stats } = useCareer();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate('/login', { replace: true });
  };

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
          <button
            type="button"
            className="sidebar__logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
          <p className="sidebar__hint">
            {user?.isDemo
              ? 'Demo auth session • Configure .env for live Firebase Auth.'
              : `Signed in as ${user?.email || 'Student'}`}
          </p>
        </div>
      </aside>
    </>
  );
}
