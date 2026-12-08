import { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  JOBS_DATA,
  INITIAL_APPLICATIONS,
  INITIAL_PROFILE,
} from '../data/jobs';
import { fetchOpportunities } from '../services/api';
import { db } from '../firebase';
import { useAuth } from './AuthContext';

const STORAGE_KEYS = {
  SAVED_JOBS: 'careerconnect_saved_jobs_v1',
  APPLICATIONS: 'careerconnect_applications_v1',
  PROFILE: 'careerconnect_profile_v1',
};

export const APPLICATION_STATUSES = [
  'Clicked Apply',
  'Submitted (student-confirmed)',
  'Under Review',
  'Shortlisted',
  'Rejected',
  'Selected',
];

const CareerContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function CareerProvider({ children }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState(JOBS_DATA);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState(null);

  const [savedJobIds, setSavedJobIds] = useState(() =>
    readStorage(STORAGE_KEYS.SAVED_JOBS, ['job-101', 'job-105'])
  );

  const [applications, setApplications] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
    return stored.map((app) => {
      if (typeof app.externalUrl === 'string' && app.externalUrl.includes('example.com/demo-apply/')) {
        const matchedJob = JOBS_DATA.find((j) => j.id === app.jobId);
        return matchedJob ? { ...app, externalUrl: matchedJob.applyUrl } : app;
      }
      return app;
    });
  });

  const [profile, setProfile] = useState(() =>
    readStorage(STORAGE_KEYS.PROFILE, INITIAL_PROFILE)
  );

  const [toast, setToast] = useState(null);
  const firestoreHydratedUid = useRef(null);

  // Sync student document from Cloud Firestore when authenticated with Firebase
  useEffect(() => {
    if (!user || user.isDemo || !db) {
      firestoreHydratedUid.current = null;
      return;
    }

    let cancelled = false;
    async function syncFromFirestore() {
      try {
        const studentRef = doc(db, 'students', user.uid);
        const snap = await getDoc(studentRef);
        if (cancelled) return;

        if (snap.exists()) {
          const data = snap.data();
          if (Array.isArray(data.savedJobIds)) setSavedJobIds(data.savedJobIds);
          if (Array.isArray(data.applications)) setApplications(data.applications);
          if (data.name || data.email) {
            setProfile((prev) => ({
              ...prev,
              name: data.name || prev.name,
              email: data.email || user.email || prev.email,
              college: data.college ?? prev.college,
              degree: data.degree ?? prev.degree,
              year: data.year ?? prev.year,
              skills: Array.isArray(data.skills) ? data.skills : prev.skills,
              resumeFileName: data.resumeFileName ?? prev.resumeFileName,
              resumeUpdatedAt: data.resumeUpdatedAt ?? prev.resumeUpdatedAt,
              portfolioUrl: data.portfolioUrl ?? prev.portfolioUrl,
              bio: data.bio ?? prev.bio,
            }));
          }
        } else {
          const initialDoc = {
            ...profile,
            name: user.displayName || profile.name,
            email: user.email || profile.email,
            savedJobIds,
            applications,
            updatedAt: serverTimestamp(),
          };
          await setDoc(studentRef, initialDoc, { merge: true });
        }
        firestoreHydratedUid.current = user.uid;
      } catch {
        // Fallback silently to localStorage if Firestore DB/rules are not yet enabled
        firestoreHydratedUid.current = null;
      }
    }

    syncFromFirestore();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!user || user.isDemo || !db || firestoreHydratedUid.current !== user.uid) {
      return;
    }
    const studentRef = doc(db, 'students', user.uid);
    setDoc(
      studentRef,
      {
        ...profile,
        savedJobIds,
        applications,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    ).catch(() => {
      // Ignore transient offline/permission errors; localStorage remains persisted
    });
  }, [user, profile, savedJobIds, applications]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3500);
  }, []);

  const loadJobs = useCallback(async ({ simulateError = false } = {}) => {
    setJobsLoading(true);
    setJobsError(null);
    try {
      const data = await fetchOpportunities({ simulateError });
      setJobs(data);
    } catch (err) {
      setJobsError(err.message || 'Failed to fetch opportunities.');
    } finally {
      setJobsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_JOBS, JSON.stringify(savedJobIds));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [savedJobIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(applications));
    } catch {
      // Ignore storage quota errors
    }
  }, [applications]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  const toggleSaveJob = useCallback(
    (jobId) => {
      setSavedJobIds((prev) => {
        const exists = prev.includes(jobId);
        const next = exists ? prev.filter((id) => id !== jobId) : [...prev, jobId];
        showToast(
          exists ? 'Removed from Saved Opportunities.' : 'Saved to your opportunities list.',
          exists ? 'info' : 'success'
        );
        return next;
      });
    },
    [showToast]
  );

  const recordApplyClick = useCallback(
    (job, { skipOpen = false } = {}) => {
      if (!job) return;

      // Open external official URL or CareerConnect Direct Apply portal in a new browser tab
      if (!skipOpen) {
        window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
      }

      setApplications((prev) => {
        const existing = prev.find((app) => app.jobId === job.id);
        if (existing) {
          showToast(
            `Opened external portal for ${job.title}. Existing tracker entry preserved.`,
            'info'
          );
          return prev;
        }

        const today = new Date().toISOString().split('T')[0];
        const newEntry = {
          id: `app-${Date.now()}`,
          jobId: job.id,
          company: job.company,
          jobTitle: job.title,
          appliedDate: today,
          status: 'Clicked Apply',
          externalUrl: job.applyUrl,
          sourceName: job.sourceName || 'CareerConnect',
          confirmedSubmitted: false,
          notes: 'Redirected to external application site. Confirm once submitted.',
        };

        showToast(
          `Redirected to ${job.company} & logged "Clicked Apply" in Tracker.`,
          'success'
        );
        return [newEntry, ...prev];
      });
    },
    [showToast]
  );

  const confirmApplicationSubmitted = useCallback(
    (applicationId) => {
      setApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId
            ? {
                ...app,
                status: 'Submitted (student-confirmed)',
                confirmedSubmitted: true,
                notes: 'Student confirmed completing submission on external portal.',
              }
            : app
        )
      );
      showToast('Application marked as Submitted (student-confirmed).', 'success');
    },
    [showToast]
  );

  const updateApplicationStatus = useCallback(
    (applicationId, nextStatus) => {
      setApplications((prev) =>
        prev.map((app) => {
          if (app.id !== applicationId) return app;
          const isClickOnly = nextStatus === 'Clicked Apply';
          return {
            ...app,
            status: nextStatus,
            confirmedSubmitted: !isClickOnly,
          };
        })
      );
      showToast(`Updated application status to "${nextStatus}".`, 'info');
    },
    [showToast]
  );

  const removeApplication = useCallback(
    (applicationId) => {
      setApplications((prev) => prev.filter((app) => app.id !== applicationId));
      showToast('Removed entry from Application Tracker.', 'info');
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (updatedProfile) => {
      setProfile(updatedProfile);
      showToast('Student profile updated successfully.', 'success');
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    setSavedJobIds(['job-101', 'job-105']);
    setApplications(INITIAL_APPLICATIONS);
    setProfile(INITIAL_PROFILE);
    showToast('Demo data restored to defaults.', 'info');
  }, [showToast]);

  const savedJobs = useMemo(
    () => jobs.filter((job) => savedJobIds.includes(job.id)),
    [jobs, savedJobIds]
  );

  const stats = useMemo(() => {
    const shortlistedCount = applications.filter(
      (app) => app.status === 'Shortlisted' || app.status === 'Selected'
    ).length;
    const confirmedCount = applications.filter(
      (app) => app.status !== 'Clicked Apply'
    ).length;
    const clickedOnlyCount = applications.filter(
      (app) => app.status === 'Clicked Apply'
    ).length;

    return {
      totalOpportunities: jobs.length,
      applicationsTracked: applications.length,
      confirmedCount,
      clickedOnlyCount,
      shortlistedCount,
      savedCount: savedJobs.length,
    };
  }, [jobs.length, applications, savedJobs.length]);

  const value = {
    jobs,
    jobsLoading,
    jobsError,
    loadJobs,
    savedJobIds,
    savedJobs,
    toggleSaveJob,
    applications,
    recordApplyClick,
    confirmApplicationSubmitted,
    updateApplicationStatus,
    removeApplication,
    profile,
    updateProfile,
    stats,
    toast,
    dismissToast: () => setToast(null),
    resetDemoData,
  };

  return <CareerContext.Provider value={value}>{children}</CareerContext.Provider>;
}

export function useCareer() {
  const ctx = useContext(CareerContext);
  if (!ctx) {
    throw new Error('useCareer must be used within a CareerProvider');
  }
  return ctx;
}
