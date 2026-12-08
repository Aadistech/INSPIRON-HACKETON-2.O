import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  MousePointerClick,
  Sparkles,
  Bookmark,
  ArrowRight,
  Compass,
  ClipboardList,
  UserCheck,
  Clock,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import JobCard from '../components/JobCard';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const { jobs, profile, stats, applications } = useCareer();

  const firstName = profile.name.trim().split(' ')[0] || 'Student';

  const recentInternships = useMemo(() => {
    return [...jobs]
      .filter((job) => job.jobType === 'Internship')
      .sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate))
      .slice(0, 3);
  }, [jobs]);

  const recommendedOpportunities = useMemo(() => {
    const userSkills = new Set(profile.skills.map((s) => s.toLowerCase()));
    return [...jobs]
      .map((job) => {
        const matchCount = job.skills.filter((skill) =>
          userSkills.has(skill.toLowerCase())
        ).length;
        return { job, matchCount };
      })
      .sort((a, b) => b.matchCount - a.matchCount)
      .slice(0, 3);
  }, [jobs, profile.skills]);

  const recentActivity = applications.slice(0, 4);

  return (
    <div className="page-container">
      {/* Welcome Banner */}
      <section className="welcome-banner card">
        <div className="welcome-banner__content">
          <span className="section-eyebrow">Student Dashboard</span>
          <h1>Welcome back, {firstName}!</h1>
          <p>
            {profile.degree} • {profile.college}. Stay on top of new internships, saved roles,
            and external application confirmations.
          </p>
        </div>
        <div className="welcome-banner__actions">
          <Link to="/jobs" className="btn btn--primary">
            <Compass size={17} />
            <span>Browse Opportunities</span>
          </Link>
          <Link to="/applications" className="btn btn--ghost">
            <ClipboardList size={17} />
            <span>Open Tracker</span>
          </Link>
        </div>
      </section>

      {/* Summary Stat Cards */}
      <section className="stats-grid" aria-label="Application overview statistics">
        <div className="stat-card card">
          <div className="stat-card__icon stat-card__icon--blue">
            <Briefcase size={20} />
          </div>
          <div>
            <p className="stat-card__label">Total Opportunities</p>
            <p className="stat-card__value">{stats.totalOpportunities}</p>
            <span className="stat-card__sub">Internships &amp; Full-Time roles</span>
          </div>
        </div>

        <div className="stat-card card">
          <div className="stat-card__icon stat-card__icon--navy">
            <MousePointerClick size={20} />
          </div>
          <div>
            <p className="stat-card__label">Applications Clicked</p>
            <p className="stat-card__value">{stats.applicationsTracked}</p>
            <span className="stat-card__sub">
              {stats.confirmedCount} confirmed • {stats.clickedOnlyCount} awaiting confirmation
            </span>
          </div>
        </div>

        <div className="stat-card card">
          <div className="stat-card__icon stat-card__icon--green">
            <Sparkles size={20} />
          </div>
          <div>
            <p className="stat-card__label">Shortlisted Applications</p>
            <p className="stat-card__value">{stats.shortlistedCount}</p>
            <span className="stat-card__sub">Shortlisted or selected roles</span>
          </div>
        </div>

        <div className="stat-card card">
          <div className="stat-card__icon stat-card__icon--amber">
            <Bookmark size={20} />
          </div>
          <div>
            <p className="stat-card__label">Saved Opportunities</p>
            <p className="stat-card__value">{stats.savedCount}</p>
            <span className="stat-card__sub">Bookmarked for later review</span>
          </div>
        </div>
      </section>

      {/* Quick Navigation & Recent Application Activity */}
      <div className="dashboard-split">
        <section className="card section-card">
          <div className="section-card__header">
            <div>
              <h2>Recent Application Activity</h2>
              <p className="text-muted">
                Track clicked portals versus confirmed submissions
              </p>
            </div>
            <Link to="/applications" className="btn-link">
              <span>Full Tracker</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <div className="empty-inline">
              <p>No application activity yet. Click Apply Now on any job to start tracking.</p>
              <Link to="/jobs" className="btn btn--primary btn--sm">
                Explore Opportunities
              </Link>
            </div>
          ) : (
            <div className="activity-list">
              {recentActivity.map((app) => (
                <div key={app.id} className="activity-item">
                  <div>
                    <Link to={`/jobs/${app.jobId}`} className="activity-item__title">
                      {app.jobTitle}
                    </Link>
                    <p className="activity-item__meta">
                      {app.company} • <Clock size={12} /> {app.appliedDate}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card section-card">
          <div className="section-card__header">
            <div>
              <h2>Quick Navigation</h2>
              <p className="text-muted">Jump directly to common student workflows</p>
            </div>
          </div>

          <div className="quick-nav-grid">
            <Link to="/jobs?type=Internship" className="quick-nav-tile">
              <Compass size={19} />
              <div>
                <strong>Browse Internships</strong>
                <span>Filter by stipend, location &amp; skills</span>
              </div>
            </Link>
            <Link to="/applications" className="quick-nav-tile">
              <ClipboardList size={19} />
              <div>
                <strong>Confirm Submissions</strong>
                <span>Update clicked applications</span>
              </div>
            </Link>
            <Link to="/saved" className="quick-nav-tile">
              <Bookmark size={19} />
              <div>
                <strong>Saved Opportunities ({stats.savedCount})</strong>
                <span>Revisit bookmarked roles</span>
              </div>
            </Link>
            <Link to="/resume-builder" className="quick-nav-tile">
              <UserCheck size={19} />
              <div>
                <strong>ATS Resume Builder</strong>
                <span>Build &amp; match resume to {profile.skills.length} skills</span>
              </div>
            </Link>
          </div>
        </section>
      </div>

      {/* Recommended Opportunities */}
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Recommended For Your Skills</h2>
            <p className="text-muted">
              Matched against your profile skills: {profile.skills.slice(0, 5).join(', ')}
            </p>
          </div>
          <Link to="/jobs" className="btn-link">
            <span>See all matches</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="jobs-grid jobs-grid--three">
          {recommendedOpportunities.map(({ job, matchCount }) => (
            <div key={job.id} className="recommended-wrap">
              <div className="match-chip">
                <Sparkles size={13} />
                <span>
                  {matchCount} skill {matchCount === 1 ? 'match' : 'matches'}
                </span>
              </div>
              <JobCard job={job} compact />
            </div>
          ))}
        </div>
      </section>

      {/* Recently Added Internships */}
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Recently Added Internships</h2>
            <p className="text-muted">Latest student openings added to CareerConnect</p>
          </div>
          <Link to="/jobs?type=Internship" className="btn-link">
            <span>Browse all internships</span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="jobs-grid jobs-grid--three">
          {recentInternships.map((job) => (
            <JobCard key={job.id} job={job} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
