import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  Info,
  MousePointerClick,
  RotateCcw,
  Trash2,
  ClipboardList,
} from 'lucide-react';
import { APPLICATION_STATUSES, useCareer } from '../context/CareerContext';
import StatusBadge from '../components/StatusBadge';

export default function ApplicationTracker() {
  const {
    applications,
    confirmApplicationSubmitted,
    updateApplicationStatus,
    removeApplication,
    resetDemoData,
    stats,
  } = useCareer();

  const [statusFilter, setStatusFilter] = useState('all');

  const filteredApplications = useMemo(() => {
    if (statusFilter === 'all') return applications;
    return applications.filter((app) => app.status === statusFilter);
  }, [applications, statusFilter]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Application Tracker</h1>
          <p className="text-muted">
            Monitor external portal clicks and manage your confirmed internship &amp; job
            submissions.
          </p>
        </div>

        <div className="page-header__actions">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={resetDemoData}
            title="Restore initial demo tracker records"
          >
            <RotateCcw size={15} />
            <span>Reset Demo Data</span>
          </button>
          <Link to="/jobs" className="btn btn--primary btn--sm">
            Explore More Roles
          </Link>
        </div>
      </div>

      {/* Clear distinction banner: Click vs Confirmed Submission */}
      <div className="tracker-legend card">
        <div className="tracker-legend__item">
          <div className="tracker-legend__icon tracker-legend__icon--click">
            <MousePointerClick size={18} />
          </div>
          <div>
            <strong>Recorded Click (&quot;Clicked Apply&quot;)</strong>
            <p>
              Logged automatically when you open a company&apos;s external application link.
              Not yet counted as submitted.
            </p>
          </div>
        </div>

        <div className="tracker-legend__divider" aria-hidden="true" />

        <div className="tracker-legend__item">
          <div className="tracker-legend__icon tracker-legend__icon--confirmed">
            <CheckCircle2 size={18} />
          </div>
          <div>
            <strong>Confirmed Submission (&quot;Submitted (student-confirmed)&quot;)</strong>
            <p>
              Marked once you confirm completing the external form, ready for review,
              shortlisting, or selection updates.
            </p>
          </div>
        </div>
      </div>

      {/* Summary Pills + Status Filter */}
      <div className="tracker-toolbar">
        <div className="tracker-counts">
          <span className="count-pill">
            Total Tracked: <strong>{stats.applicationsTracked}</strong>
          </span>
          <span className="count-pill count-pill--warn">
            Click Recorded Only: <strong>{stats.clickedOnlyCount}</strong>
          </span>
          <span className="count-pill count-pill--success">
            Confirmed Submissions: <strong>{stats.confirmedCount}</strong>
          </span>
        </div>

        <div className="tracker-filter">
          <label htmlFor="tracker-status-filter" className="filter-label">
            Filter by Status:
          </label>
          <select
            id="tracker-status-filter"
            className="form-select form-select--sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses ({applications.length})</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredApplications.length === 0 ? (
        <div className="state-card card">
          <ClipboardList size={38} className="text-muted" />
          <h3>
            {applications.length === 0
              ? 'No applications tracked yet'
              : 'No applications match this status'}
          </h3>
          <p>
            {applications.length === 0
              ? 'When you click Apply Now on any opportunity, CareerConnect logs it here so you can confirm and track progress.'
              : 'Try selecting "All Statuses" to see your complete application history.'}
          </p>
          {applications.length === 0 ? (
            <Link to="/jobs" className="btn btn--primary">
              Browse Opportunities
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => setStatusFilter('all')}
            >
              Show All Applications
            </button>
          )}
        </div>
      ) : (
        <div className="card table-card">
          <div className="table-responsive">
            <table className="tracker-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Job Title</th>
                  <th>Application Date</th>
                  <th>Application Status</th>
                  <th>External Link</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => {
                  const isClickOnly = app.status === 'Clicked Apply';
                  return (
                    <tr
                      key={app.id}
                      className={isClickOnly ? 'row--click-only' : ''}
                    >
                      <td>
                        <div className="table-company">
                          <strong>{app.company}</strong>
                          <span className="table-sub">
                            {isClickOnly
                              ? 'Click recorded • Pending confirmation'
                              : 'Confirmed submission'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <Link to={`/jobs/${app.jobId}`} className="table-job-link">
                          {app.jobTitle}
                        </Link>
                      </td>
                      <td className="text-nowrap">{app.appliedDate}</td>
                      <td>
                        <div className="status-cell">
                          <StatusBadge status={app.status} />
                          <select
                            aria-label={`Update status for ${app.jobTitle}`}
                            className="status-select"
                            value={app.status}
                            onChange={(e) =>
                              updateApplicationStatus(app.id, e.target.value)
                            }
                          >
                            {APPLICATION_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td>
                        <a
                          href={app.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="external-link-pill"
                          title={app.externalUrl}
                        >
                          <span>External Portal</span>
                          <ExternalLink size={13} />
                        </a>
                      </td>
                      <td>
                        <div className="table-actions">
                          {isClickOnly && (
                            <button
                              type="button"
                              className="btn btn--primary btn--xs"
                              onClick={() => confirmApplicationSubmitted(app.id)}
                            >
                              <CheckCircle2 size={13} />
                              <span>Confirm Submitted</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="icon-btn icon-btn--danger"
                            onClick={() => removeApplication(app.id)}
                            aria-label={`Remove ${app.jobTitle} from tracker`}
                            title="Remove record"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="table-footer-note">
            <Info size={14} />
            <span>
              Tracker entries are stored locally in your browser (localStorage) for
              hackathon demonstration and structured for seamless MongoDB/Node.js API sync.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
