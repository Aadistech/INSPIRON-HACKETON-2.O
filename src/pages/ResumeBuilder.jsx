import { useEffect, useMemo, useState } from 'react';
import {
  FileText,
  Printer,
  Download,
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Target,
  UserCheck,
} from 'lucide-react';
import { useCareer } from '../context/CareerContext';

const RESUME_STORAGE_KEY = 'careerconnect_ats_resume_v1';

function buildInitialResume(profile) {
  return {
    fullName: profile.name || 'Aarav Sharma',
    email: profile.email || 'aarav.sharma@student.edu.in',
    phone: '+91 98765 43210',
    location: 'Pune, Maharashtra, India',
    linkedinUrl: 'https://linkedin.com/in/aarav-sharma-dev',
    githubOrPortfolio: profile.portfolioUrl || 'https://github.com/aarav-sharma',
    summary:
      profile.bio ||
      'Computer Science undergraduate skilled in full-stack web development, REST APIs, and problem solving. Seeking a software engineering internship to build scalable, user-centric products.',
    education: {
      degree: profile.degree || 'B.Tech in Computer Science & Engineering',
      institution: profile.college || 'National Institute of Technology, Pune',
      duration: profile.year || '2023 – 2027',
      grade: '8.7 / 10.0 CGPA',
    },
    skills:
      Array.isArray(profile.skills) && profile.skills.length > 0
        ? profile.skills
        : ['React', 'JavaScript', 'Node.js', 'Python', 'HTML5', 'CSS3', 'SQL', 'Git'],
    experiences: [
      {
        id: 'exp-1',
        role: 'Web Development Intern',
        company: 'Campus Tech Club',
        duration: 'May 2026 – Jul 2026',
        location: 'Remote',
        bullets: [
          'Built responsive React dashboard pages and reduced page load time by 32% through component memoization.',
          'Integrated REST APIs with Axios and implemented client-side validation for 1,200+ student registrations.',
        ],
      },
    ],
    projects: [
      {
        id: 'proj-1',
        title: 'CareerConnect — Job & Internship Portal',
        techStack: 'React, Node.js, Express, MongoDB, Firebase Auth',
        link: 'https://github.com/Aadistech/INSPIRON-HACKETON-2.O',
        bullets: [
          'Engineered a full-stack student career portal with multi-source filtering across Internshala, MyInternships, and Prosple.',
          'Implemented JWT & Firebase authentication, unique-indexed MongoDB application tracking, and Cloud Firestore profile sync.',
        ],
      },
    ],
    certifications: [
      'Meta Front-End Developer Certificate — Coursera (2026)',
      'AWS Cloud Practitioner Essentials (2026)',
    ],
  };
}

export default function ResumeBuilder() {
  const { profile, updateProfile, jobs } = useCareer();

  const [resume, setResume] = useState(() => {
    try {
      const saved = localStorage.getItem(RESUME_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage read errors
    }
    return buildInitialResume(profile);
  });

  const [skillInput, setSkillInput] = useState('');
  const [certInput, setCertInput] = useState('');
  const [targetJobId, setTargetJobId] = useState(jobs[0]?.id || '');

  useEffect(() => {
    try {
      localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(resume));
    } catch {
      // Ignore storage quota errors
    }
  }, [resume]);

  const targetJob = useMemo(
    () => jobs.find((j) => j.id === targetJobId) || jobs[0] || null,
    [jobs, targetJobId]
  );

  // ATS Readiness Checks
  const atsAudit = useMemo(() => {
    const checks = [
      {
        label: 'Complete contact details (Name, Email, Phone, Location)',
        passed:
          Boolean(resume.fullName.trim()) &&
          Boolean(resume.email.trim()) &&
          Boolean(resume.phone.trim()) &&
          Boolean(resume.location.trim()),
        weight: 20,
      },
      {
        label: 'Focused summary (at least 60 characters)',
        passed: resume.summary.trim().length >= 60,
        weight: 15,
      },
      {
        label: 'Education section filled (Degree & Institution)',
        passed:
          Boolean(resume.education.degree.trim()) &&
          Boolean(resume.education.institution.trim()),
        weight: 15,
      },
      {
        label: 'At least 5 relevant technical skills listed',
        passed: resume.skills.length >= 5,
        weight: 20,
      },
      {
        label: 'At least 1 project or internship with bullet points',
        passed:
          resume.projects.some((p) => p.title.trim() && p.bullets.some((b) => b.trim())) ||
          resume.experiences.some((e) => e.role.trim() && e.bullets.some((b) => b.trim())),
        weight: 20,
      },
      {
        label: 'Quantified impact (numbers or metrics in bullets)',
        passed: [...resume.experiences, ...resume.projects].some((item) =>
          item.bullets.some((b) => /\d+/.test(b))
        ),
        weight: 10,
      },
    ];

    const score = checks.reduce((sum, item) => sum + (item.passed ? item.weight : 0), 0);
    return { score, checks };
  }, [resume]);

  // Target Job Keyword Match
  const keywordMatch = useMemo(() => {
    if (!targetJob) return { matched: [], missing: [] };
    const resumeSkillSet = new Set(resume.skills.map((s) => s.toLowerCase()));
    const resumeText = [
      resume.summary,
      ...resume.projects.map((p) => `${p.title} ${p.techStack} ${p.bullets.join(' ')}`),
      ...resume.experiences.map((e) => `${e.role} ${e.bullets.join(' ')}`),
    ]
      .join(' ')
      .toLowerCase();

    const matched = [];
    const missing = [];
    targetJob.skills.forEach((skill) => {
      const low = skill.toLowerCase();
      if (resumeSkillSet.has(low) || resumeText.includes(low)) {
        matched.push(skill);
      } else {
        missing.push(skill);
      }
    });
    return { matched, missing };
  }, [targetJob, resume]);

  const updateField = (field) => (e) => {
    setResume((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const updateEducation = (field) => (e) => {
    setResume((prev) => ({
      ...prev,
      education: { ...prev.education, [field]: e.target.value },
    }));
  };

  const addSkill = (rawSkill = skillInput) => {
    const trimmed = rawSkill.trim();
    if (!trimmed) return;
    if (!resume.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setResume((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    }
    if (rawSkill === skillInput) setSkillInput('');
  };

  const removeSkill = (skillToRemove) => {
    setResume((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const addExperience = () => {
    setResume((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        {
          id: `exp-${Date.now()}`,
          role: '',
          company: '',
          duration: '',
          location: '',
          bullets: [''],
        },
      ],
    }));
  };

  const updateExperience = (id, field, value) => {
    setResume((prev) => ({
      ...prev,
      experiences: prev.experiences.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const removeExperience = (id) => {
    setResume((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((exp) => exp.id !== id),
    }));
  };

  const addProject = () => {
    setResume((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          id: `proj-${Date.now()}`,
          title: '',
          techStack: '',
          link: '',
          bullets: [''],
        },
      ],
    }));
  };

  const updateProject = (id, field, value) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.map((proj) =>
        proj.id === id ? { ...proj, [field]: value } : proj
      ),
    }));
  };

  const removeProject = (id) => {
    setResume((prev) => ({
      ...prev,
      projects: prev.projects.filter((proj) => proj.id !== id),
    }));
  };

  const addCertification = () => {
    const trimmed = certInput.trim();
    if (!trimmed) return;
    setResume((prev) => ({
      ...prev,
      certifications: [...prev.certifications, trimmed],
    }));
    setCertInput('');
  };

  const removeCertification = (index) => {
    setResume((prev) => ({
      ...prev,
      certifications: prev.certifications.filter((_, idx) => idx !== index),
    }));
  };

  const handleSyncFromProfile = () => {
    setResume((prev) => ({
      ...prev,
      fullName: profile.name || prev.fullName,
      email: profile.email || prev.email,
      githubOrPortfolio: profile.portfolioUrl || prev.githubOrPortfolio,
      summary: profile.bio || prev.summary,
      education: {
        ...prev.education,
        degree: profile.degree || prev.education.degree,
        institution: profile.college || prev.education.institution,
        duration: profile.year || prev.education.duration,
      },
      skills: profile.skills.length ? profile.skills : prev.skills,
    }));
  };

  const handleSaveToProfile = () => {
    updateProfile({
      ...profile,
      name: resume.fullName.trim() || profile.name,
      email: resume.email.trim() || profile.email,
      college: resume.education.institution.trim() || profile.college,
      degree: resume.education.degree.trim() || profile.degree,
      skills: resume.skills,
      bio: resume.summary.trim() || profile.bio,
      resumeFileName: `${(resume.fullName || 'Student').replace(/\s+/g, '_')}_ATS_Resume.pdf`,
      resumeUpdatedAt: new Date().toISOString().split('T')[0],
    });
  };

  const handleDownloadPlainText = () => {
    const lines = [
      resume.fullName.toUpperCase(),
      [resume.email, resume.phone, resume.location, resume.linkedinUrl, resume.githubOrPortfolio]
        .filter(Boolean)
        .join(' | '),
      '',
      'SUMMARY',
      resume.summary,
      '',
      'EDUCATION',
      `${resume.education.degree} — ${resume.education.institution} (${resume.education.duration}) | ${resume.education.grade}`,
      '',
      'TECHNICAL SKILLS',
      resume.skills.join(', '),
      '',
    ];

    if (resume.experiences.length > 0) {
      lines.push('EXPERIENCE');
      resume.experiences.forEach((exp) => {
        lines.push(`${exp.role} | ${exp.company} | ${exp.duration} | ${exp.location}`);
        exp.bullets.filter(Boolean).forEach((b) => lines.push(`- ${b}`));
        lines.push('');
      });
    }

    if (resume.projects.length > 0) {
      lines.push('PROJECTS');
      resume.projects.forEach((proj) => {
        lines.push(`${proj.title} (${proj.techStack})${proj.link ? ` — ${proj.link}` : ''}`);
        proj.bullets.filter(Boolean).forEach((b) => lines.push(`- ${b}`));
        lines.push('');
      });
    }

    if (resume.certifications.length > 0) {
      lines.push('CERTIFICATIONS');
      resume.certifications.forEach((c) => lines.push(`- ${c}`));
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resume.fullName || 'Student').replace(/\s+/g, '_')}_ATS_Resume.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-container">
      <div className="page-header no-print">
        <div>
          <h1>ATS-Friendly Resume Builder</h1>
          <p className="text-muted">
            Build a clean, single-column, ATS-parseable student resume and check keyword
            alignment against live CareerConnect internships.
          </p>
        </div>

        <div className="page-header__actions">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handleSyncFromProfile}
          >
            <RefreshCw size={15} />
            <span>Sync from Profile</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handleSaveToProfile}
          >
            <UserCheck size={15} />
            <span>Save Skills to Profile</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={handleDownloadPlainText}
          >
            <Download size={15} />
            <span>Export .TXT</span>
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => window.print()}
          >
            <Printer size={15} />
            <span>Download ATS PDF</span>
          </button>
        </div>
      </div>

      <div className="resume-builder-layout">
        {/* Left Pane: ATS Score, Keyword Matcher & Form Editor */}
        <div className="resume-editor-col no-print">
          {/* ATS Score Card */}
          <section className="card ats-score-card">
            <div className="ats-score-card__top">
              <div>
                <span className="section-eyebrow">ATS Compatibility</span>
                <h2>Readiness Score: {atsAudit.score}%</h2>
              </div>
              <span
                className={`ats-score-badge ${
                  atsAudit.score >= 80
                    ? 'ats-score-badge--high'
                    : atsAudit.score >= 55
                    ? 'ats-score-badge--mid'
                    : 'ats-score-badge--low'
                }`}
              >
                {atsAudit.score >= 80
                  ? 'ATS Ready'
                  : atsAudit.score >= 55
                  ? 'Good Progress'
                  : 'Needs Details'}
              </span>
            </div>

            <div className="ats-progress-track" aria-hidden="true">
              <div
                className="ats-progress-fill"
                style={{ width: `${atsAudit.score}%` }}
              />
            </div>

            <ul className="ats-checklist">
              {atsAudit.checks.map((item) => (
                <li key={item.label} className={item.passed ? 'passed' : 'pending'}>
                  {item.passed ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />}
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Target Job Keyword Matcher */}
          {targetJob && (
            <section className="card ats-matcher-card">
              <div className="ats-matcher-card__header">
                <Target size={18} className="text-accent" />
                <div>
                  <h3>Job Keyword Matcher</h3>
                  <p className="text-muted">
                    Compare your resume skills against any CareerConnect role
                  </p>
                </div>
              </div>

              <select
                aria-label="Select target job for keyword matching"
                className="form-select"
                value={targetJob.id}
                onChange={(e) => setTargetJobId(e.target.value)}
              >
                {jobs.map((job) => (
                  <option key={job.id} value={job.id}>
                    {job.title} — {job.company}
                  </option>
                ))}
              </select>

              <div className="keyword-match-groups">
                <div>
                  <span className="filter-label">
                    Matched Keywords ({keywordMatch.matched.length})
                  </span>
                  <div className="skill-filter-chips">
                    {keywordMatch.matched.length === 0 ? (
                      <span className="text-muted" style={{ fontSize: '0.82rem' }}>
                        No matched keywords yet.
                      </span>
                    ) : (
                      keywordMatch.matched.map((kw) => (
                        <span key={kw} className="kw-pill kw-pill--matched">
                          <CheckCircle2 size={12} />
                          <span>{kw}</span>
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {keywordMatch.missing.length > 0 && (
                  <div>
                    <span className="filter-label">
                      Missing Keywords (Click to add to Skills)
                    </span>
                    <div className="skill-filter-chips">
                      {keywordMatch.missing.map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          className="kw-pill kw-pill--missing"
                          onClick={() => addSkill(kw)}
                        >
                          <Plus size={12} />
                          <span>{kw}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Resume Form Sections */}
          <section className="card resume-form-card">
            <h3>1. Contact Information</h3>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="rb-name">Full Name</label>
                <input
                  id="rb-name"
                  type="text"
                  className="form-input"
                  value={resume.fullName}
                  onChange={updateField('fullName')}
                />
              </div>
              <div className="form-field">
                <label htmlFor="rb-email">Email</label>
                <input
                  id="rb-email"
                  type="email"
                  className="form-input"
                  value={resume.email}
                  onChange={updateField('email')}
                />
              </div>
              <div className="form-field">
                <label htmlFor="rb-phone">Phone</label>
                <input
                  id="rb-phone"
                  type="text"
                  className="form-input"
                  value={resume.phone}
                  onChange={updateField('phone')}
                />
              </div>
              <div className="form-field">
                <label htmlFor="rb-location">Location</label>
                <input
                  id="rb-location"
                  type="text"
                  className="form-input"
                  value={resume.location}
                  onChange={updateField('location')}
                />
              </div>
              <div className="form-field">
                <label htmlFor="rb-linkedin">LinkedIn URL</label>
                <input
                  id="rb-linkedin"
                  type="text"
                  className="form-input"
                  value={resume.linkedinUrl}
                  onChange={updateField('linkedinUrl')}
                />
              </div>
              <div className="form-field">
                <label htmlFor="rb-github">GitHub / Portfolio URL</label>
                <input
                  id="rb-github"
                  type="text"
                  className="form-input"
                  value={resume.githubOrPortfolio}
                  onChange={updateField('githubOrPortfolio')}
                />
              </div>
            </div>
          </section>

          <section className="card resume-form-card">
            <h3>2. Professional Summary</h3>
            <div className="form-field">
              <textarea
                rows={3}
                aria-label="Professional Summary"
                className="form-input"
                placeholder="Write a concise 2-3 sentence summary highlighting your degree, core skills, and target role..."
                value={resume.summary}
                onChange={updateField('summary')}
              />
            </div>
          </section>

          <section className="card resume-form-card">
            <h3>3. Education</h3>
            <div className="form-grid">
              <div className="form-field form-field--full">
                <label htmlFor="rb-degree">Degree &amp; Specialization</label>
                <input
                  id="rb-degree"
                  type="text"
                  className="form-input"
                  value={resume.education.degree}
                  onChange={updateEducation('degree')}
                />
              </div>
              <div className="form-field">
                <label htmlFor="rb-inst">College / University</label>
                <input
                  id="rb-inst"
                  type="text"
                  className="form-input"
                  value={resume.education.institution}
                  onChange={updateEducation('institution')}
                />
              </div>
              <div className="form-field">
                <label htmlFor="rb-dur">Duration / Year</label>
                <input
                  id="rb-dur"
                  type="text"
                  className="form-input"
                  value={resume.education.duration}
                  onChange={updateEducation('duration')}
                />
              </div>
              <div className="form-field form-field--full">
                <label htmlFor="rb-grade">CGPA / Percentage</label>
                <input
                  id="rb-grade"
                  type="text"
                  className="form-input"
                  value={resume.education.grade}
                  onChange={updateEducation('grade')}
                />
              </div>
            </div>
          </section>

          <section className="card resume-form-card">
            <h3>4. Technical Skills</h3>
            <div className="skill-add-row">
              <input
                type="text"
                className="form-input"
                placeholder="Add skill (e.g. TypeScript, Docker)..."
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
              />
              <button type="button" className="btn btn--ghost" onClick={() => addSkill()}>
                <Plus size={16} />
                <span>Add</span>
              </button>
            </div>
            <div className="profile-skills-list">
              {resume.skills.map((skill) => (
                <span key={skill} className="skill-tag skill-tag--removable">
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </section>

          <section className="card resume-form-card">
            <div className="resume-section-head">
              <h3>5. Experience / Internships</h3>
              <button type="button" className="btn btn--ghost btn--xs" onClick={addExperience}>
                <Plus size={14} />
                <span>Add Experience</span>
              </button>
            </div>

            {resume.experiences.map((exp, idx) => (
              <div key={exp.id} className="resume-subblock">
                <div className="resume-subblock__head">
                  <strong>Experience #{idx + 1}</strong>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => removeExperience(exp.id)}
                    aria-label="Remove experience"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Role Title</label>
                    <input
                      type="text"
                      className="form-input"
                      value={exp.role}
                      onChange={(e) => updateExperience(exp.id, 'role', e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label>Organization</label>
                    <input
                      type="text"
                      className="form-input"
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label>Duration</label>
                    <input
                      type="text"
                      className="form-input"
                      value={exp.duration}
                      onChange={(e) => updateExperience(exp.id, 'duration', e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label>Location</label>
                    <input
                      type="text"
                      className="form-input"
                      value={exp.location}
                      onChange={(e) => updateExperience(exp.id, 'location', e.target.value)}
                    />
                  </div>
                  <div className="form-field form-field--full">
                    <label>Action Bullet Points (one per line)</label>
                    <textarea
                      rows={3}
                      className="form-input"
                      value={exp.bullets.join('\n')}
                      onChange={(e) =>
                        updateExperience(exp.id, 'bullets', e.target.value.split('\n'))
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </section>

          <section className="card resume-form-card">
            <div className="resume-section-head">
              <h3>6. Projects</h3>
              <button type="button" className="btn btn--ghost btn--xs" onClick={addProject}>
                <Plus size={14} />
                <span>Add Project</span>
              </button>
            </div>

            {resume.projects.map((proj, idx) => (
              <div key={proj.id} className="resume-subblock">
                <div className="resume-subblock__head">
                  <strong>Project #{idx + 1}</strong>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => removeProject(proj.id)}
                    aria-label="Remove project"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Project Title</label>
                    <input
                      type="text"
                      className="form-input"
                      value={proj.title}
                      onChange={(e) => updateProject(proj.id, 'title', e.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label>Tech Stack</label>
                    <input
                      type="text"
                      className="form-input"
                      value={proj.techStack}
                      onChange={(e) => updateProject(proj.id, 'techStack', e.target.value)}
                    />
                  </div>
                  <div className="form-field form-field--full">
                    <label>Project URL (optional)</label>
                    <input
                      type="text"
                      className="form-input"
                      value={proj.link}
                      onChange={(e) => updateProject(proj.id, 'link', e.target.value)}
                    />
                  </div>
                  <div className="form-field form-field--full">
                    <label>Impact Bullet Points (one per line)</label>
                    <textarea
                      rows={3}
                      className="form-input"
                      value={proj.bullets.join('\n')}
                      onChange={(e) =>
                        updateProject(proj.id, 'bullets', e.target.value.split('\n'))
                      }
                    />
                  </div>
                </div>
              </div>
            ))}
          </section>

          <section className="card resume-form-card">
            <h3>7. Certifications &amp; Achievements</h3>
            <div className="skill-add-row">
              <input
                type="text"
                className="form-input"
                placeholder="Add certification or hackathon achievement..."
                value={certInput}
                onChange={(e) => setCertInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCertification();
                  }
                }}
              />
              <button type="button" className="btn btn--ghost" onClick={addCertification}>
                <Plus size={16} />
                <span>Add</span>
              </button>
            </div>
            <ul className="cert-edit-list">
              {resume.certifications.map((cert, idx) => (
                <li key={`${cert}-${idx}`}>
                  <span>{cert}</span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => removeCertification(idx)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Pane: Clean Single-Column ATS Resume Preview */}
        <div className="resume-preview-col">
          <div className="resume-preview-bar no-print">
            <span className="ats-format-pill">
              <Sparkles size={14} />
              <span>Single-Column ATS Format • Selectable Text PDF</span>
            </span>
            <button
              type="button"
              className="btn btn--primary btn--xs"
              onClick={() => window.print()}
            >
              <FileText size={13} />
              <span>Print / Save PDF</span>
            </button>
          </div>

          <article className="ats-sheet" aria-label="ATS Resume Live Preview">
            <header className="ats-sheet__header">
              <h1>{resume.fullName || 'Your Name'}</h1>
              <p className="ats-sheet__contact">
                {[
                  resume.location,
                  resume.phone,
                  resume.email,
                  resume.linkedinUrl,
                  resume.githubOrPortfolio,
                ]
                  .filter(Boolean)
                  .join('  •  ')}
              </p>
            </header>

            {resume.summary && (
              <section className="ats-sheet__section">
                <h2>SUMMARY</h2>
                <p>{resume.summary}</p>
              </section>
            )}

            <section className="ats-sheet__section">
              <h2>EDUCATION</h2>
              <div className="ats-entry">
                <div className="ats-entry__top">
                  <strong>{resume.education.institution}</strong>
                  <span>{resume.education.duration}</span>
                </div>
                <div className="ats-entry__sub">
                  <span>{resume.education.degree}</span>
                  <span>{resume.education.grade}</span>
                </div>
              </div>
            </section>

            {resume.skills.length > 0 && (
              <section className="ats-sheet__section">
                <h2>TECHNICAL SKILLS</h2>
                <p>{resume.skills.join(', ')}</p>
              </section>
            )}

            {resume.experiences.length > 0 && (
              <section className="ats-sheet__section">
                <h2>EXPERIENCE</h2>
                {resume.experiences.map((exp) => (
                  <div key={exp.id} className="ats-entry">
                    <div className="ats-entry__top">
                      <strong>
                        {exp.role || 'Role'}
                        {exp.company ? ` — ${exp.company}` : ''}
                      </strong>
                      <span>{exp.duration}</span>
                    </div>
                    {exp.location && <div className="ats-entry__loc">{exp.location}</div>}
                    <ul>
                      {exp.bullets
                        .filter((b) => b.trim())
                        .map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                    </ul>
                  </div>
                ))}
              </section>
            )}

            {resume.projects.length > 0 && (
              <section className="ats-sheet__section">
                <h2>PROJECTS</h2>
                {resume.projects.map((proj) => (
                  <div key={proj.id} className="ats-entry">
                    <div className="ats-entry__top">
                      <strong>
                        {proj.title || 'Project Title'}
                        {proj.techStack ? ` | ${proj.techStack}` : ''}
                      </strong>
                      {proj.link && <span className="ats-entry__link">{proj.link}</span>}
                    </div>
                    <ul>
                      {proj.bullets
                        .filter((b) => b.trim())
                        .map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                    </ul>
                  </div>
                ))}
              </section>
            )}

            {resume.certifications.length > 0 && (
              <section className="ats-sheet__section">
                <h2>CERTIFICATIONS &amp; ACHIEVEMENTS</h2>
                <ul>
                  {resume.certifications.map((cert, idx) => (
                    <li key={idx}>{cert}</li>
                  ))}
                </ul>
              </section>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
