import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  Info,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import { COMPANIES } from '../data/jobs';
import { useCareer } from '../context/CareerContext';

const PLATFORM_BENEFITS = [
  {
    icon: Compass,
    title: 'Curated Student Roles',
    description:
      'Browse internships and entry-level full-time roles filtered specifically by skills, stipend, and eligibility.',
  },
  {
    icon: ExternalLink,
    title: 'Direct External Applications',
    description:
      'Apply straight on company application portals in one click without repetitive third-party forms.',
  },
  {
    icon: ClipboardCheck,
    title: 'Smart Application Tracker',
    description:
      'Automatically log every Apply click and clearly separate click-outs from student-confirmed submissions.',
  },
  {
    icon: ShieldCheck,
    title: 'Clear Eligibility & Deadlines',
    description:
      'Review degree criteria, work mode, compensation, and closing dates upfront before applying.',
  },
];

export default function LandingPage() {
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();
  const { jobs, stats, toast, dismissToast } = useCareer();

  const featuredInternships = jobs
    .filter((job) => job.jobType === 'Internship' && job.isFeatured)
    .slice(0, 3);

  const handleHeroSearch = (query) => {
    const trimmed = query.trim();
    navigate(trimmed ? `/jobs?q=${encodeURIComponent(trimmed)}` : '/jobs');
  };

  return (
    <div className="landing-page">
      <Navbar variant="landing" />

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-section__inner">
          <div className="hero-pill">
            <Sparkles size={14} />
            <span>Student Career &amp; Internship Platform • {stats.totalOpportunities} Active Roles</span>
          </div>

          <h1 className="hero-title">Find Your Next Career Opportunity</h1>
          <p className="hero-subtitle">
            Discover verified student internships and entry-level engineering roles, apply
            directly on company portals, and manage every application from one focused dashboard.
          </p>

          <div className="hero-search-wrap">
            <SearchBar
              value={heroQuery}
              onChange={setHeroQuery}
              onSubmit={handleHeroSearch}
              placeholder="Search internships, skills (React, Python), or companies..."
              showButton
              buttonLabel="Search Roles"
              size="lg"
            />
            <div className="hero-quick-tags">
              <span>Popular:</span>
              {['Frontend', 'Python', 'Data Analyst', 'Remote', 'Cloud'].map((term) => (
                <button
                  key={term}
                  type="button"
                  className="quick-tag-btn"
                  onClick={() => navigate(`/jobs?q=${encodeURIComponent(term)}`)}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="hero-cta-row">
            <Link to="/jobs" className="btn btn--primary btn--lg">
              <span>Explore Opportunities</span>
              <ArrowRight size={18} />
            </Link>
            <Link to="/dashboard" className="btn btn--outline-light btn--lg">
              <span>Get Started</span>
            </Link>
          </div>

          <div className="hero-metrics">
            <div className="hero-metric">
              <strong>{stats.totalOpportunities}+</strong>
              <span>Active Listings</span>
            </div>
            <div className="hero-metric">
              <strong>{COMPANIES.length}</strong>
              <span>Partner Companies</span>
            </div>
            <div className="hero-metric">
              <strong>100%</strong>
              <span>Student-Focused</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Companies */}
      <section className="landing-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">Top Employers</span>
              <h2>Featured Companies Hiring Students</h2>
            </div>
            <Link to="/jobs" className="btn-link">
              <span>View all roles</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="companies-grid">
            {COMPANIES.map((company) => (
              <Link
                key={company.id}
                to={`/jobs?q=${encodeURIComponent(company.name)}`}
                className="company-card card"
              >
                <div className="company-card__top">
                  <div
                    className="company-logo company-logo--lg"
                    style={{ backgroundColor: company.brandColor }}
                    aria-hidden="true"
                  >
                    {company.initials}
                  </div>
                  <span className="company-card__roles">
                    {company.openRoles} Open Roles
                  </span>
                </div>
                <h3>{company.name}</h3>
                <p className="company-card__industry">
                  <Building2 size={14} />
                  <span>
                    {company.industry} • {company.location}
                  </span>
                </p>
                <p className="company-card__desc">{company.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Internships */}
      <section className="landing-section landing-section--tinted">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">Handpicked Roles</span>
              <h2>Featured Internship Listings</h2>
            </div>
            <div className="landing-source-links">
              <Link to="/jobs?source=MyInternships" className="btn btn--ghost btn--sm">
                MyInternships
              </Link>
              <Link to="/jobs?source=Internshala" className="btn btn--ghost btn--sm">
                Internshala
              </Link>
              <Link to="/jobs?source=Prosple" className="btn btn--ghost btn--sm">
                Prosple
              </Link>
              <Link to="/jobs?type=Internship" className="btn btn--primary btn--sm">
                <span>All Internships</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>

          <div className="jobs-grid jobs-grid--three">
            {featuredInternships.map((job) => (
              <JobCard key={job.id} job={job} compact />
            ))}
          </div>
        </div>
      </section>

      {/* Platform Benefits */}
      <section className="landing-section">
        <div className="container">
          <div className="section-heading section-heading--centered">
            <span className="section-eyebrow">Why CareerConnect</span>
            <h2>Built to Simplify Student Job Hunting</h2>
            <p className="section-subtitle">
              No clutter, no guesswork—just clear eligibility criteria, direct application links,
              and honest tracking from click to offer.
            </p>
          </div>

          <div className="benefits-grid">
            {PLATFORM_BENEFITS.map(({ icon: Icon, title, description }) => (
              <div key={title} className="benefit-card card">
                <div className="benefit-card__icon">
                  <Icon size={22} />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>

          <div className="cta-banner card">
            <div>
              <h3>Ready to organize your internship search?</h3>
              <p>
                Jump into your Student Dashboard to view matched opportunities and track every
                application.
              </p>
            </div>
            <div className="cta-banner__actions">
              <Link to="/jobs" className="btn btn--ghost">
                Explore Opportunities
              </Link>
              <Link to="/dashboard" className="btn btn--primary">
                <TrendingUp size={16} />
                <span>Go to Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container landing-footer__grid">
          <div>
            <div className="brand-logo">
              <span className="brand-logo__mark">
                <TrendingUp size={18} />
              </span>
              <span className="brand-logo__text brand-logo__text--light">
                Career<strong>Connect</strong>
              </span>
            </div>
            <p className="landing-footer__tagline">
              A student-first job and internship portal designed for transparent discovery and
              structured application tracking.
            </p>
          </div>

          <div>
            <h4>Portal</h4>
            <ul className="footer-links">
              <li>
                <Link to="/dashboard">Student Dashboard</Link>
              </li>
              <li>
                <Link to="/jobs">Browse Opportunities</Link>
              </li>
              <li>
                <Link to="/applications">Application Tracker</Link>
              </li>
              <li>
                <Link to="/saved">Saved Opportunities</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Categories</h4>
            <ul className="footer-links">
              <li>
                <Link to="/jobs?q=Frontend">Frontend &amp; Full Stack</Link>
              </li>
              <li>
                <Link to="/jobs?q=Python">Python &amp; Data Science</Link>
              </li>
              <li>
                <Link to="/jobs?q=Cloud">Cloud &amp; Cybersecurity</Link>
              </li>
              <li>
                <Link to="/jobs?q=UI%2FUX">UI/UX Design</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Student Account</h4>
            <ul className="footer-links">
              <li>
                <Link to="/profile">My Profile &amp; Resume</Link>
              </li>
              <li>
                <Link to="/applications">Submission Status Guide</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="container landing-footer__bottom">
          <span>© 2026 CareerConnect Portal. Frontend Hackathon Prototype.</span>
          <span>Demo external application links use example.com placeholders.</span>
        </div>
      </footer>

      {toast && (
        <div className={`toast toast--${toast.type}`} role="status" aria-live="polite">
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <Info size={18} />}
          <span>{toast.message}</span>
          <button
            type="button"
            className="toast__close"
            onClick={dismissToast}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
