import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  Send,
  ArrowLeft,
  Building2,
  MapPin,
  IndianRupee,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';

export default function ExternalApplyPortal() {
  const { id } = useParams();
  const {
    jobs,
    profile,
    applications,
    confirmApplicationSubmitted,
    recordApplyClick,
  } = useCareer();

  const job = jobs.find((j) => j.id === id);
  const existingApp = applications.find((a) => a.jobId === id);

  const [fullName, setFullName] = useState(profile.name || '');
  const [email, setEmail] = useState(profile.email || '');
  const [college, setCollege] = useState(profile.college || '');
  const [resumeLink, setResumeLink] = useState(
    profile.portfolioUrl || profile.resumeFileName || ''
  );
  const [coverNote, setCoverNote] = useState('');
  const [submitted, setSubmitted] = useState(
    Boolean(existingApp && existingApp.status !== 'Clicked Apply')
  );

  if (!job) {
    return (
      <div className="page-container" style={{ maxWidth: 680, margin: '48px auto' }}>
        <div className="state-card card">
          <h2>Application Portal Not Found</h2>
          <p>This opportunity could not be located.</p>
          <Link to="/jobs" className="btn btn--primary">
            Back to Browse Jobs
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmitApplication = (e) => {
    e.preventDefault();
    if (!existingApp) {
      recordApplyClick(job, { skipOpen: true });
    }
    // Find or confirm in next microtask
    setTimeout(() => {
      const latest = JSON.parse(
        localStorage.getItem('careerconnect_applications_v1') || '[]'
      );
      const match = latest.find((a) => a.jobId === job.id);
      if (match) {
        confirmApplicationSubmitted(match.id);
      }
    }, 50);
    setSubmitted(true);
  };

  return (
    <div className="auth-page" style={{ display: 'block', padding: '36px 16px' }}>
      <div className="container" style={{ maxWidth: 760 }}>
        <div style={{ marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="brand-logo">
            <span className="brand-logo__mark">
              <BriefcaseBusiness size={20} />
            </span>
            <span className="brand-logo__text">
              Career<strong>Connect</strong> Direct Portal
            </span>
          </div>
          <Link to={`/jobs/${job.id}`} className="btn btn--ghost btn--sm">
            <ArrowLeft size={15} />
            <span>Back to Job</span>
          </Link>
        </div>

        <div className="card" style={{ padding: 28 }}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 18, marginBottom: 22 }}>
            <span className="section-eyebrow">{job.sourceName} Application Form</span>
            <h1 style={{ fontSize: '1.5rem', color: 'var(--navy-900)', marginBottom: 6 }}>
              {job.title}
            </h1>
            <div className="job-card__meta">
              <span className="meta-pill">
                <Building2 size={14} />
                <span>{job.company}</span>
              </span>
              <span className="meta-pill">
                <MapPin size={14} />
                <span>
                  {job.location} • {job.workMode}
                </span>
              </span>
              <span className="meta-pill meta-pill--highlight">
                <IndianRupee size={14} />
                <span>{job.stipendDisplay}</span>
              </span>
            </div>
          </div>

          {submitted ? (
            <div className="state-card" style={{ padding: '28px 16px' }}>
              <CheckCircle2 size={46} style={{ color: 'var(--success-text)' }} />
              <h2>Application Submitted!</h2>
              <p>
                Your application for <strong>{job.title}</strong> at{' '}
                <strong>{job.company}</strong> has been recorded and confirmed in your
                Application Tracker.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                <Link to="/applications" className="btn btn--primary">
                  View Application Tracker
                </Link>
                <Link to="/jobs" className="btn btn--ghost">
                  Browse More Opportunities
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitApplication} className="auth-form">
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="apply-name">Full Name</label>
                  <input
                    id="apply-name"
                    type="text"
                    className="form-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="apply-email">Email Address</label>
                  <input
                    id="apply-email"
                    type="email"
                    className="form-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field form-field--full">
                  <label htmlFor="apply-college">College / University</label>
                  <input
                    id="apply-college"
                    type="text"
                    className="form-input"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field form-field--full">
                  <label htmlFor="apply-resume">
                    <FileText size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                    Resume / Portfolio Link
                  </label>
                  <input
                    id="apply-resume"
                    type="text"
                    className="form-input"
                    value={resumeLink}
                    onChange={(e) => setResumeLink(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field form-field--full">
                  <label htmlFor="apply-note">Why are you a good fit for this role?</label>
                  <textarea
                    id="apply-note"
                    rows={4}
                    className="form-input"
                    placeholder="Briefly highlight relevant projects, skills, and availability..."
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn--primary btn--lg">
                <Send size={17} />
                <span>Submit Application</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
