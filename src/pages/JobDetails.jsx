import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  IndianRupee,
  Info,
  MapPin,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';
import StatusBadge from '../components/StatusBadge';

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    jobs,
    savedJobIds,
    toggleSaveJob,
    recordApplyClick,
    applications,
    confirmApplicationSubmitted,
  } = useCareer();

  const job = jobs.find((item) => item.id === id);

  if (!job) {
    return (
      <div className="page-container">
        <div className="state-card card state-card--error">
          <AlertTriangle size={40} />
          <h2>Opportunity Not Found</h2>
          <p>
            The job or internship listing you requested does not exist or may have expired.
          </p>
          <Link to="/jobs" className="btn btn--primary">
            <ArrowLeft size={16} />
            <span>Back to Browse Jobs</span>
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = savedJobIds.includes(job.id);
  const trackedApp = applications.find((app) => app.jobId === job.id);

  const formattedDeadline = new Date(job.deadline).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="page-container">
      <div className="details-breadcrumb">
        <button
          type="button"
          className="btn-link"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <span>/</span>
        <Link to="/jobs">Browse Opportunities</Link>
        <span>/</span>
        <span className="text-muted">{job.title}</span>
      </div>

      {/* Tracker Confirmation Banner if student already clicked Apply */}
      {trackedApp && (
        <div
          className={`tracker-callout card ${
            trackedApp.status === 'Clicked Apply'
              ? 'tracker-callout--pending'
              : 'tracker-callout--confirmed'
          }`}
        >
          <div className="tracker-callout__info">
            <StatusBadge status={trackedApp.status} />
            <p>
              {trackedApp.status === 'Clicked Apply'
                ? `You clicked Apply on ${trackedApp.appliedDate}. If you completed the form on the external portal, confirm your submission below.`
                : `Tracked in your Application Tracker (logged on ${trackedApp.appliedDate}).`}
            </p>
          </div>
          <div className="tracker-callout__actions">
            {trackedApp.status === 'Clicked Apply' && (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => confirmApplicationSubmitted(trackedApp.id)}
              >
                <CheckCircle2 size={15} />
                <span>Confirm Submitted</span>
              </button>
            )}
            <Link to="/applications" className="btn btn--ghost btn--sm">
              View in Tracker
            </Link>
          </div>
        </div>
      )}

      <div className="details-layout">
        {/* Main Job Details */}
        <article className="details-main card">
          <div className="details-header">
            <div className="details-header__brand">
              <div
                className="company-logo company-logo--xl"
                style={{ backgroundColor: job.companyColor }}
                aria-hidden="true"
              >
                {job.companyInitials}
              </div>
              <div>
                <span className="details-category">{job.category}</span>
                <h1>{job.title}</h1>
                <p className="details-company">{job.company}</p>
              </div>
            </div>

            <div className="details-header__actions">
              <button
                type="button"
                className={`btn ${isSaved ? 'btn--saved' : 'btn--ghost'}`}
                onClick={() => toggleSaveJob(job.id)}
              >
                <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? 'Saved' : 'Save Job'}</span>
              </button>

              <button
                type="button"
                className="btn btn--primary"
                onClick={() => recordApplyClick(job)}
              >
                <span>Apply Now</span>
                <ExternalLink size={16} />
              </button>
            </div>
          </div>

          <div className="details-highlights">
            <div className="highlight-item">
              <MapPin size={17} />
              <div>
                <span className="highlight-item__label">Location &amp; Mode</span>
                <strong>
                  {job.location} ({job.workMode})
                </strong>
              </div>
            </div>
            <div className="highlight-item">
              <Briefcase size={17} />
              <div>
                <span className="highlight-item__label">Job Type &amp; Duration</span>
                <strong>
                  {job.jobType} • {job.duration}
                </strong>
              </div>
            </div>
            <div className="highlight-item">
              <IndianRupee size={17} />
              <div>
                <span className="highlight-item__label">
                  {job.jobType === 'Internship' ? 'Stipend' : 'Compensation'}
                </span>
                <strong>{job.stipendDisplay}</strong>
              </div>
            </div>
            <div className="highlight-item">
              <Calendar size={17} />
              <div>
                <span className="highlight-item__label">Application Deadline</span>
                <strong>{formattedDeadline}</strong>
              </div>
            </div>
          </div>

          <section className="details-section">
            <h2>Job Description</h2>
            <p>{job.description}</p>
          </section>

          <section className="details-section">
            <h2>Key Responsibilities</h2>
            <ul className="details-list">
              {job.responsibilities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="details-section">
            <h2>Required Skills</h2>
            <div className="details-skills">
              {job.skills.map((skill) => (
                <span key={skill} className="skill-tag skill-tag--lg">
                  {skill}
                </span>
              ))}
            </div>
          </section>

          <section className="details-section">
            <h2>Eligibility Criteria</h2>
            <div className="eligibility-box">
              <GraduationCap size={20} />
              <p>{job.eligibility}</p>
            </div>
          </section>
        </article>

        {/* Right Sidebar Info */}
        <aside className="details-sidebar">
          <div className="card details-side-card">
            <h3>Official Application Portal</h3>
            <p className="text-muted">
              Clicking Apply Now opens the external application page in a new browser tab
              and logs a <strong>Clicked Apply</strong> entry in your tracker.
            </p>

            {job.sourceName && (
              <div className="source-attribution-box">
                <span>Source Platform:</span>
                <strong>{job.sourceName}</strong>
                {job.sourceWebsite && job.sourceName !== 'CareerConnect' && (
                  <a
                    href={job.sourceWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-link"
                  >
                    <span>Visit {job.sourceName}</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}

            <div className="demo-url-box">
              <Info size={15} />
              <div>
                <span className="demo-url-box__label">Application Destination:</span>
                <code>{job.applyUrl}</code>
              </div>
            </div>

            <button
              type="button"
              className="btn btn--primary btn--full"
              onClick={() => recordApplyClick(job)}
            >
              <span>Apply on External Website</span>
              <ExternalLink size={16} />
            </button>

            <button
              type="button"
              className="btn btn--ghost btn--full"
              onClick={() => toggleSaveJob(job.id)}
            >
              <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} />
              <span>{isSaved ? 'Remove from Saved' : 'Save for Later'}</span>
            </button>
          </div>

          <div className="card details-side-card">
            <h3>About {job.company}</h3>
            <p className="text-muted">{job.companyAbout}</p>
            <div className="company-meta-row">
              <Clock size={14} />
              <span>Posted on {job.postedDate}</span>
            </div>
            <Link
              to={`/jobs?q=${encodeURIComponent(job.company)}`}
              className="btn-link"
            >
              More roles at {job.company}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
