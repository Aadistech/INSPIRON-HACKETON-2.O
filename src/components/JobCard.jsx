import { Link } from 'react-router-dom';
import {
  MapPin,
  Briefcase,
  IndianRupee,
  Calendar,
  Bookmark,
  ExternalLink,
  ArrowRight,
  Check,
  Globe,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';

export default function JobCard({ job, compact = false }) {
  const { savedJobIds, toggleSaveJob, recordApplyClick, applications } = useCareer();
  const isSaved = savedJobIds.includes(job.id);
  const existingApplication = applications.find((app) => app.jobId === job.id);

  const formattedDeadline = new Date(job.deadline).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article className={`job-card card ${compact ? 'job-card--compact' : ''}`}>
      <div className="job-card__top">
        <div className="job-card__brand">
          <div
            className="company-logo"
            style={{ backgroundColor: job.companyColor }}
            aria-hidden="true"
          >
            {job.companyInitials}
          </div>
          <div>
            <Link to={`/jobs/${job.id}`} className="job-card__title">
              {job.title}
            </Link>
            <p className="job-card__company">{job.company}</p>
          </div>
        </div>

        <button
          type="button"
          className={`icon-btn ${isSaved ? 'icon-btn--saved' : ''}`}
          onClick={() => toggleSaveJob(job.id)}
          aria-label={isSaved ? `Unsave ${job.title}` : `Save ${job.title}`}
          title={isSaved ? 'Remove from Saved' : 'Save Opportunity'}
        >
          <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="job-card__meta">
        <span className="meta-pill">
          <MapPin size={14} aria-hidden="true" />
          <span>
            {job.location} • {job.workMode}
          </span>
        </span>
        <span
          className={`meta-pill ${
            job.jobType === 'Full-Time' ? 'meta-pill--navy' : 'meta-pill--blue'
          }`}
        >
          <Briefcase size={14} aria-hidden="true" />
          <span>{job.jobType}</span>
        </span>
        <span className="meta-pill meta-pill--highlight">
          <IndianRupee size={14} aria-hidden="true" />
          <span>{job.stipendDisplay}</span>
        </span>
        <span className="meta-pill">
          <Calendar size={14} aria-hidden="true" />
          <span>Deadline: {formattedDeadline}</span>
        </span>
        {job.sourceName && (
          <span className="meta-pill meta-pill--source" title={`Source: ${job.sourceName}`}>
            <Globe size={13} aria-hidden="true" />
            <span>
              {job.sourceName}
              {job.isDemo ? ' (Demo)' : ''}
            </span>
          </span>
        )}
      </div>

      {!compact && <p className="job-card__desc">{job.description}</p>}

      <div className="job-card__skills">
        {job.skills.slice(0, compact ? 4 : 5).map((skill) => (
          <span key={skill} className="skill-tag">
            {skill}
          </span>
        ))}
      </div>

      <div className="job-card__actions">
        <Link to={`/jobs/${job.id}`} className="btn btn--ghost btn--sm">
          <span>View Details</span>
          <ArrowRight size={15} />
        </Link>

        <div className="job-card__action-right">
          {existingApplication && (
            <span
              className="applied-indicator"
              title={`Tracker status: ${existingApplication.status}`}
            >
              <Check size={13} />
              <span>{existingApplication.status}</span>
            </span>
          )}
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => recordApplyClick(job)}
          >
            <span>Apply Now</span>
            <ExternalLink size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
