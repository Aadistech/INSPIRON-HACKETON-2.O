import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  Menu,
  Bookmark,
  UserCircle2,
  Sparkles,
  LogOut,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ variant = 'app', onMenuToggle }) {
  const { profile, stats } = useCareer();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const displayName = user?.displayName || profile.name;

  if (variant === 'landing') {
    return (
      <header className="landing-nav">
        <div className="container landing-nav__inner">
          <Link to="/" className="brand-logo">
            <span className="brand-logo__mark">
              <BriefcaseBusiness size={20} />
            </span>
            <span className="brand-logo__text">
              Career<strong>Connect</strong>
            </span>
          </Link>

          <nav className="landing-nav__links" aria-label="Primary navigation">
            <NavLink to="/jobs" className="landing-nav__link">
              Explore Opportunities
            </NavLink>
            <NavLink to="/dashboard" className="landing-nav__link">
              Dashboard
            </NavLink>
            <NavLink to="/applications" className="landing-nav__link">
              Tracker
            </NavLink>
            <NavLink to="/saved" className="landing-nav__link">
              Saved ({stats.savedCount})
            </NavLink>
          </nav>

          <div className="landing-nav__actions">
            <Link to="/jobs" className="btn btn--ghost btn--sm">
              Browse Jobs
            </Link>
            <Link to="/dashboard" className="btn btn--primary btn--sm">
              <Sparkles size={15} />
              <span>Dashboard</span>
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="app-navbar">
      <div className="app-navbar__left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          onClick={onMenuToggle}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <Link to="/" className="brand-logo brand-logo--compact">
          <span className="brand-logo__mark">
            <BriefcaseBusiness size={18} />
          </span>
          <span className="brand-logo__text">
            Career<strong>Connect</strong>
          </span>
        </Link>
      </div>

      <div className="app-navbar__right">
        <Link to="/saved" className="navbar-pill" title="Saved Opportunities">
          <Bookmark size={16} />
          <span className="hide-sm">Saved</span>
          <span className="navbar-pill__badge">{stats.savedCount}</span>
        </Link>

        <Link to="/profile" className="navbar-profile" title="View Student Profile">
          <UserCircle2 size={22} className="text-navy" />
          <div className="navbar-profile__info hide-sm">
            <span className="navbar-profile__name">{displayName}</span>
            <span className="navbar-profile__meta">{user?.email || profile.year}</span>
          </div>
        </Link>

        <button
          type="button"
          className="icon-btn"
          onClick={handleLogout}
          title="Sign Out"
          aria-label="Sign Out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
