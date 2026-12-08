import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit3,
  Save,
  X,
  Plus,
  Mail,
  Building2,
  GraduationCap,
  FileText,
  ExternalLink,
  CheckCircle2,
  UserCircle2,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';

export default function Profile() {
  const { profile, updateProfile, stats } = useCareer();

  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState(profile);
  const [skillInput, setSkillInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleStartEdit = () => {
    setFormState(profile);
    setErrorMsg('');
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setFormState(profile);
    setSkillInput('');
    setErrorMsg('');
    setIsEditing(false);
  };

  const handleFieldChange = (field) => (e) => {
    setFormState((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    const exists = formState.skills.some(
      (s) => s.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      setFormState((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    }
    setSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormState((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim()) {
      setErrorMsg('Student name and email address are required.');
      return;
    }
    updateProfile({
      ...formState,
      name: formState.name.trim(),
      email: formState.email.trim(),
      college: formState.college.trim(),
      degree: formState.degree.trim(),
      year: formState.year.trim(),
      resumeFileName: formState.resumeFileName.trim(),
      resumeUpdatedAt: new Date().toISOString().split('T')[0],
    });
    setIsEditing(false);
    setErrorMsg('');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Student Profile</h1>
          <p className="text-muted">
            Manage your academic details, skills, and resume information for better role
            recommendations.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleStartEdit}
          >
            <Edit3 size={16} />
            <span>Edit Profile</span>
          </button>
        )}
      </div>

      <div className="profile-layout">
        {/* Summary Card */}
        <aside className="card profile-summary-card">
          <div className="profile-avatar">
            <UserCircle2 size={54} />
          </div>
          <h2>{profile.name}</h2>
          <p className="profile-email">{profile.email}</p>
          <p className="profile-bio">{profile.bio}</p>

          <div className="profile-mini-stats">
            <div>
              <strong>{stats.applicationsTracked}</strong>
              <span>Tracked</span>
            </div>
            <div>
              <strong>{stats.savedCount}</strong>
              <span>Saved</span>
            </div>
            <div>
              <strong>{profile.skills.length}</strong>
              <span>Skills</span>
            </div>
          </div>
        </aside>

        {/* Main Profile View / Edit Form */}
        <section className="card profile-details-card">
          {isEditing ? (
            <form onSubmit={handleSave} className="profile-form">
              <div className="profile-form__header">
                <h2>Edit Student Information</h2>
                <div className="profile-form__actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={handleCancelEdit}
                  >
                    <X size={15} />
                    <span>Cancel</span>
                  </button>
                  <button type="submit" className="btn btn--primary btn--sm">
                    <Save size={15} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>

              {errorMsg && <div className="form-error">{errorMsg}</div>}

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="profile-name">Student Name</label>
                  <input
                    id="profile-name"
                    type="text"
                    className="form-input"
                    value={formState.name}
                    onChange={handleFieldChange('name')}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profile-email">Email Address</label>
                  <input
                    id="profile-email"
                    type="email"
                    className="form-input"
                    value={formState.email}
                    onChange={handleFieldChange('email')}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profile-college">College / University</label>
                  <input
                    id="profile-college"
                    type="text"
                    className="form-input"
                    value={formState.college}
                    onChange={handleFieldChange('college')}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profile-degree">Degree</label>
                  <input
                    id="profile-degree"
                    type="text"
                    className="form-input"
                    value={formState.degree}
                    onChange={handleFieldChange('degree')}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profile-year">Current Year / Graduation</label>
                  <input
                    id="profile-year"
                    type="text"
                    className="form-input"
                    value={formState.year}
                    onChange={handleFieldChange('year')}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="profile-resume">Resume File Name</label>
                  <input
                    id="profile-resume"
                    type="text"
                    className="form-input"
                    value={formState.resumeFileName}
                    onChange={handleFieldChange('resumeFileName')}
                  />
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="profile-portfolio">Portfolio / Resume Link</label>
                  <input
                    id="profile-portfolio"
                    type="url"
                    className="form-input"
                    value={formState.portfolioUrl}
                    onChange={handleFieldChange('portfolioUrl')}
                  />
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="profile-bio">Short Bio</label>
                  <textarea
                    id="profile-bio"
                    rows={3}
                    className="form-input"
                    value={formState.bio}
                    onChange={handleFieldChange('bio')}
                  />
                </div>

                <div className="form-field form-field--full">
                  <label htmlFor="profile-skill-input">Skills</label>
                  <div className="skill-add-row">
                    <input
                      id="profile-skill-input"
                      type="text"
                      className="form-input"
                      placeholder="Add a skill (e.g. TypeScript, Docker)..."
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={handleAddSkill}
                    >
                      <Plus size={16} />
                      <span>Add</span>
                    </button>
                  </div>

                  <div className="profile-skills-list">
                    {formState.skills.map((skill) => (
                      <span key={skill} className="skill-tag skill-tag--removable">
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          aria-label={`Remove ${skill}`}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className="profile-view">
              <div className="profile-view__section">
                <h3>Academic &amp; Contact Details</h3>
                <div className="profile-info-grid">
                  <div className="profile-info-item">
                    <Mail size={17} />
                    <div>
                      <span>Email Address</span>
                      <strong>{profile.email}</strong>
                    </div>
                  </div>
                  <div className="profile-info-item">
                    <Building2 size={17} />
                    <div>
                      <span>College / University</span>
                      <strong>{profile.college}</strong>
                    </div>
                  </div>
                  <div className="profile-info-item">
                    <GraduationCap size={17} />
                    <div>
                      <span>Degree &amp; Year</span>
                      <strong>
                        {profile.degree} • {profile.year}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="profile-view__section">
                <h3>Skills</h3>
                <div className="profile-skills-list">
                  {profile.skills.map((skill) => (
                    <span key={skill} className="skill-tag skill-tag--lg">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="profile-view__section">
                <h3>Resume Information</h3>
                <div className="resume-box">
                  <div className="resume-box__left">
                    <div className="resume-box__icon">
                      <FileText size={22} />
                    </div>
                    <div>
                      <strong>{profile.resumeFileName}</strong>
                      <p>
                        <CheckCircle2 size={13} />
                        <span>Last updated on {profile.resumeUpdatedAt}</span>
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link to="/resume-builder" className="btn btn--primary btn--sm">
                      <FileText size={14} />
                      <span>Open ATS Resume Builder</span>
                    </Link>
                    {profile.portfolioUrl && (
                      <a
                        href={profile.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--ghost btn--sm"
                      >
                        <span>Open Portfolio</span>
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
