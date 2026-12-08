import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  Lock,
  Mail,
  User,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  KeyRound,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCareer } from '../context/CareerContext';

function parseFirebaseConfigInput(rawText) {
  const apiKeyMatch = rawText.match(/apiKey\s*:\s*["']([^"']+)["']/);
  const appIdMatch = rawText.match(/appId\s*:\s*["']([^"']+)["']/);
  const authDomainMatch = rawText.match(/authDomain\s*:\s*["']([^"']+)["']/);
  const projectIdMatch = rawText.match(/projectId\s*:\s*["']([^"']+)["']/);
  const storageBucketMatch = rawText.match(/storageBucket\s*:\s*["']([^"']+)["']/);
  const senderIdMatch = rawText.match(/messagingSenderId\s*:\s*["']([^"']+)["']/);

  if (!apiKeyMatch || !appIdMatch) {
    return null;
  }

  return {
    apiKey: apiKeyMatch[1].trim(),
    appId: appIdMatch[1].trim(),
    authDomain: authDomainMatch?.[1]?.trim() || 'inspiron-5ba80.firebaseapp.com',
    projectId: projectIdMatch?.[1]?.trim() || 'inspiron-5ba80',
    storageBucket:
      storageBucketMatch?.[1]?.trim() || 'inspiron-5ba80.firebasestorage.app',
    messagingSenderId: senderIdMatch?.[1]?.trim() || '583337100407',
  };
}

export default function AuthPage() {
  const {
    signInWithEmail,
    registerWithEmail,
    signInWithGoogle,
    resetPassword,
    applyFirebaseConfig,
    isFirebaseConfigured,
    authError,
    clearAuthError,
  } = useAuth();
  const { profile, updateProfile } = useCareer();

  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || '/dashboard';

  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const [showConfigBox, setShowConfigBox] = useState(false);
  const [configSnippet, setConfigSnippet] = useState('');

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setLocalError('');
    setInfoMessage('');
    clearAuthError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setInfoMessage('');

    if (!email.trim() || !password) {
      setLocalError('Email address and password are required.');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setLocalError('Please enter your full name to create an account.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        const signedInUser = await signInWithEmail(email, password);
        updateProfile({
          ...profile,
          name: signedInUser.displayName || profile.name,
          email: signedInUser.email || email.trim(),
        });
      } else {
        await registerWithEmail({ name, email, password, college });
        updateProfile({
          ...profile,
          name: name.trim(),
          email: email.trim(),
          college: college.trim() || profile.college,
        });
      }
      navigate(destination, { replace: true });
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLocalError('');
    setInfoMessage('');
    setSubmitting(true);
    try {
      const googleUser = await signInWithGoogle(email);
      updateProfile({
        ...profile,
        name: googleUser.displayName || profile.name,
        email: googleUser.email || profile.email,
      });
      navigate(destination, { replace: true });
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setLocalError('');
    setInfoMessage('');
    if (!email.trim()) {
      setLocalError('Enter your email address first to receive a password reset link.');
      return;
    }
    try {
      await resetPassword(email);
      setInfoMessage(`Password reset email sent to ${email.trim()}.`);
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const handleApplyConfig = (e) => {
    e.preventDefault();
    setLocalError('');
    setInfoMessage('');
    const parsed = parseFirebaseConfigInput(configSnippet);
    if (!parsed) {
      setLocalError(
        'Could not find apiKey and appId. Paste the full const firebaseConfig = { ... } snippet from Firebase Console > Project Settings > Your apps.'
      );
      return;
    }
    try {
      applyFirebaseConfig(parsed);
      setInfoMessage('Live Firebase Auth connected for inspiron-5ba80! You can now sign in.');
      setShowConfigBox(false);
    } catch (err) {
      setLocalError(err.message);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="auth-page">
      <div className="auth-shell">
        {/* Left Brand Panel */}
        <aside className="auth-hero">
          <div className="brand-logo">
            <span className="brand-logo__mark">
              <BriefcaseBusiness size={20} />
            </span>
            <span className="brand-logo__text brand-logo__text--light">
              Career<strong>Connect</strong>
            </span>
          </div>

          <div className="auth-hero__body">
            <span className="hero-pill">
              <Sparkles size={14} />
              <span>Student Career &amp; Internship Portal</span>
            </span>
            <h1>Sign in to explore internships &amp; track your applications.</h1>
            <p>
              Access curated roles from MyInternships, Internshala, and Prosple, bookmark
              opportunities, and manage your career profile securely.
            </p>

            <ul className="auth-feature-list">
              <li>
                <CheckCircle2 size={17} />
                <span>Single sign-on via Google or Email &amp; Password</span>
              </li>
              <li>
                <CheckCircle2 size={17} />
                <span>Personalized skill-matched internship recommendations</span>
              </li>
              <li>
                <CheckCircle2 size={17} />
                <span>Track portal clicks vs. confirmed submissions</span>
              </li>
            </ul>
          </div>

          <div className="auth-hero__footer">
            <ShieldCheck size={16} />
            <span>
              {isFirebaseConfigured
                ? 'Live Firebase Authentication Connected (inspiron-5ba80)'
                : 'Ready for Firebase Authentication (inspiron-5ba80)'}
            </span>
          </div>
        </aside>

        {/* Right Form Panel */}
        <main className="auth-card-wrap">
          <div className="auth-card card">
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                className={`auth-tab ${mode === 'signin' ? 'auth-tab--active' : ''}`}
                onClick={() => switchMode('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={`auth-tab ${mode === 'signup' ? 'auth-tab--active' : ''}`}
                onClick={() => switchMode('signup')}
              >
                Create Account
              </button>
            </div>

            <div className="auth-card__heading">
              <h2>
                {mode === 'signin'
                  ? 'Welcome back, Student'
                  : 'Create your Student Account'}
              </h2>
              <p className="text-muted">
                {mode === 'signin'
                  ? 'Sign in with your CareerConnect credentials or Google account.'
                  : 'Register with your email to access internships and application tracking.'}
              </p>
            </div>

            {!isFirebaseConfigured && (
              <div className="auth-local-banner">
                <div className="auth-local-banner__top">
                  <span>
                    <strong>Instant Hackathon Auth Active</strong> — Demo login:{' '}
                    <code>student@college.edu.in</code> / <code>student123</code> (or
                    create a new account)
                  </span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => setShowConfigBox((prev) => !prev)}
                  >
                    <KeyRound size={13} />
                    <span>Connect Live Firebase</span>
                    {showConfigBox ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>
                </div>

                {showConfigBox && (
                  <form onSubmit={handleApplyConfig} className="firebase-paste-form">
                    <textarea
                      rows={4}
                      className="form-input"
                      placeholder={`Paste const firebaseConfig = { apiKey: "...", appId: "..." } from Firebase Console > Project Settings > Your apps`}
                      value={configSnippet}
                      onChange={(e) => setConfigSnippet(e.target.value)}
                    />
                    <button type="submit" className="btn btn--primary btn--sm">
                      Activate Live Firebase Auth (inspiron-5ba80)
                    </button>
                  </form>
                )}
              </div>
            )}

            {displayError && (
              <div className="form-error" role="alert">
                {displayError}
              </div>
            )}

            {infoMessage && (
              <div className="auth-success" role="status">
                {infoMessage}
              </div>
            )}

            <button
              type="button"
              className="btn btn--ghost btn--full google-btn"
              onClick={handleGoogleSignIn}
              disabled={submitting}
            >
              <span className="google-g-badge" aria-hidden="true">
                G
              </span>
              <span>Continue with Google</span>
            </button>

            <div className="auth-divider">
              <span>or continue with email</span>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {mode === 'signup' && (
                <>
                  <div className="form-field">
                    <label htmlFor="auth-name">Full Name</label>
                    <div className="input-with-icon">
                      <User size={16} />
                      <input
                        id="auth-name"
                        type="text"
                        className="form-input"
                        placeholder="e.g. Aarav Sharma"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="auth-college">College / University (Optional)</label>
                    <div className="input-with-icon">
                      <GraduationCap size={16} />
                      <input
                        id="auth-college"
                        type="text"
                        className="form-input"
                        placeholder="e.g. VJTI Mumbai"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="form-field">
                <label htmlFor="auth-email">Email Address</label>
                <div className="input-with-icon">
                  <Mail size={16} />
                  <input
                    id="auth-email"
                    type="email"
                    className="form-input"
                    placeholder="student@college.edu.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <div className="auth-password-row">
                  <label htmlFor="auth-password">Password</label>
                  {mode === 'signin' && isFirebaseConfigured && (
                    <button
                      type="button"
                      className="btn-link auth-forgot-btn"
                      onClick={handleForgotPassword}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="input-with-icon">
                  <Lock size={16} />
                  <input
                    id="auth-password"
                    type="password"
                    className="form-input"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--full btn--lg"
                disabled={submitting}
              >
                <span>
                  {submitting
                    ? 'Please wait...'
                    : mode === 'signin'
                    ? 'Sign In to Portal'
                    : 'Create Student Account'}
                </span>
                <ArrowRight size={17} />
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
