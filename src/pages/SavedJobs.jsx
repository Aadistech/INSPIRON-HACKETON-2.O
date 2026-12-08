import { Link } from 'react-router-dom';
import {
  BookmarkX,
  Compass,
  ExternalLink,
  MapPin,
  Briefcase,
  IndianRupee,
  Calendar,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';

export default function SavedJobs() {
  const { savedJobs, toggleSaveJob, recordApplyClick } = useCareer();

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Saved Opportunities</h1>
          <p className="text-muted">
            Review bookmarked internships and full-time openings before their deadlines
            close.
          </p>
        </div>

        <Link to="/jobs" className="btn btn--primary btn--sm">
          <Compass size={16} />
          <span>Discover More</span>
        </Link>
      </div>

      {savedJobs.length === 0 ? (
        <div className="state-card card">
          <BookmarkX size={40} className="text-muted" />
          <h3>No saved opportunities yet</h3>
          <p>
            Click the bookmark icon on any internship or job card to keep it handy for
            later review and comparison.
          </p>
          <Link to="/jobs" className="btn btn--primary">
            Browse Opportunities
          </Link>
        </div>
      ) : (
        <div className="saved-grid">
          {savedJobs.map((job) => (
            <article key={job.id} className="saved-card card">
              <div className="saved-card__top">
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
                  className="btn btn--ghost btn--xs saved-remove-btn"
                  onClick={() => toggleSaveJob(job.id)}
                >
                  <Trash2 size={14} />
                  <span>Remove</span>
                </button>
              </div>

              <div className="job-card__meta">
                <span className="meta-pill">
                  <MapPin size={14} />
                  <span>
                    {job.location} • {job.workMode}
                  </span>
                </span>
                <span className="meta-pill meta-pill--blue">
                  <Briefcase size={14} />
                  <span>{job.jobType}</span>
                </span>
                <span className="meta-pill meta-pill--highlight">
                  <IndianRupee size={14} />
                  <span>{job.stipendDisplay}</span>
                </span>
                <span className="meta-pill">
                  <Calendar size={14} />
                  <span>Deadline: {job.deadline}</span>
                </span>
              </div>

              <p className="job-card__desc">{job.description}</p>

              <div className="job-card__skills">
                {job.skills.map((skill) => (
                  <span key={skill} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="job-card__actions">
                <Link to={`/jobs/${job.id}`} className="btn btn--ghost btn--sm">
                  <span>Job Details</span>
                  <ArrowRight size={15} />
                </Link>

                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => recordApplyClick(job)}
                >
                  <span>Apply Now</span>
                  <ExternalLink size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
