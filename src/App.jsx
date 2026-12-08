import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CareerProvider } from './context/CareerContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import BrowseJobs from './pages/BrowseJobs';
import JobDetails from './pages/JobDetails';
import ApplicationTracker from './pages/ApplicationTracker';
import SavedJobs from './pages/SavedJobs';
import Profile from './pages/Profile';
import ResumeBuilder from './pages/ResumeBuilder';
import ExternalApplyPortal from './pages/ExternalApplyPortal';
import './App.css';

function ProtectedRoute({ children }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="auth-loading-screen" role="status" aria-live="polite">
        <div className="auth-spinner" />
        <p>Checking authentication...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

function RootGate() {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="auth-loading-screen" role="status" aria-live="polite">
        <div className="auth-spinner" />
        <p>Loading CareerConnect...</p>
      </div>
    );
  }

  // Show the authentication page first when an unauthenticated user opens the portal
  return user ? <LandingPage /> : <AuthPage />;
}

function AuthRouteGate() {
  const { user, authLoading } = useAuth();
  if (authLoading) {
    return (
      <div className="auth-loading-screen" role="status" aria-live="polite">
        <div className="auth-spinner" />
        <p>Loading CareerConnect...</p>
      </div>
    );
  }
  return user ? <Navigate to="/dashboard" replace /> : <AuthPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <CareerProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootGate />} />
            <Route path="/login" element={<AuthRouteGate />} />
            <Route path="/auth" element={<AuthRouteGate />} />

            <Route
              path="/apply-portal/:id"
              element={
                <ProtectedRoute>
                  <ExternalApplyPortal />
                </ProtectedRoute>
              }
            />

            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/jobs" element={<BrowseJobs />} />
              <Route path="/jobs/:id" element={<JobDetails />} />
              <Route path="/applications" element={<ApplicationTracker />} />
              <Route path="/saved" element={<SavedJobs />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/resume-builder" element={<ResumeBuilder />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CareerProvider>
    </AuthProvider>
  );
}
