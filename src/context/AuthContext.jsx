import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import {
  initFirebaseServices,
  saveRuntimeFirebaseConfig,
  clearRuntimeFirebaseConfig,
} from '../firebase';

const SESSION_KEY = 'careerconnect_auth_session_v1';
const LOCAL_ACCOUNTS_KEY = 'careerconnect_local_accounts_v1';

const DEFAULT_LOCAL_ACCOUNTS = [
  {
    uid: 'local-student-1',
    name: 'Aarav Sharma',
    email: 'student@college.edu.in',
    password: 'student123',
    college: 'National Institute of Technology, Pune',
  },
];

const AuthContext = createContext(null);

function readLocalAccounts() {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) {
      localStorage.setItem(
        LOCAL_ACCOUNTS_KEY,
        JSON.stringify(DEFAULT_LOCAL_ACCOUNTS)
      );
      return DEFAULT_LOCAL_ACCOUNTS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_LOCAL_ACCOUNTS;
  }
}

function writeLocalAccounts(accounts) {
  localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function formatAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/unauthorized-domain':
      return 'Add "localhost" in Firebase Console > Authentication > Settings > Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Enable Email/Password & Google in Firebase Console > Authentication > Sign-in method.';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}

export function AuthProvider({ children }) {
  const [fbState, setFbState] = useState(() => initFirebaseServices());

  const [user, setUser] = useState(() => {
    if (!fbState.configured) {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [authLoading, setAuthLoading] = useState(fbState.configured);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!fbState.configured || !fbState.auth) {
      setAuthLoading(false);
      return undefined;
    }

    setAuthLoading(true);
    const unsubscribe = onAuthStateChanged(fbState.auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName:
            firebaseUser.displayName ||
            firebaseUser.email?.split('@')[0] ||
            'Student',
          photoURL: firebaseUser.photoURL || '',
          providerId: firebaseUser.providerData?.[0]?.providerId || 'password',
          isDemo: false,
        });
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [fbState]);

  const signInWithEmail = useCallback(
    async (email, password) => {
      setAuthError('');
      const normalizedEmail = email.trim().toLowerCase();

      if (fbState.configured && fbState.auth) {
        try {
          const cred = await signInWithEmailAndPassword(
            fbState.auth,
            normalizedEmail,
            password
          );
          return cred.user;
        } catch (err) {
          const msg = formatAuthError(err);
          setAuthError(msg);
          throw new Error(msg);
        }
      }

      // Local hackathon fallback when Firebase Web Config is not set yet
      const accounts = readLocalAccounts();
      const match = accounts.find((acc) => acc.email.toLowerCase() === normalizedEmail);
      if (!match) {
        const msg =
          'No account found for this email yet. Switch to "Create Account" to register in 5 seconds!';
        setAuthError(msg);
        throw new Error(msg);
      }
      if (match.password !== password) {
        const msg = 'Incorrect password. Please try again.';
        setAuthError(msg);
        throw new Error(msg);
      }

      const sessionUser = {
        uid: match.uid,
        email: match.email,
        displayName: match.name,
        college: match.college || '',
        providerId: 'local-password',
        isDemo: true,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      return sessionUser;
    },
    [fbState]
  );

  const registerWithEmail = useCallback(
    async ({ name, email, password, college = '' }) => {
      setAuthError('');
      const normalizedEmail = email.trim().toLowerCase();

      if (fbState.configured && fbState.auth) {
        try {
          const cred = await createUserWithEmailAndPassword(
            fbState.auth,
            normalizedEmail,
            password
          );
          if (name && name.trim()) {
            await updateProfile(cred.user, { displayName: name.trim() });
          }
          const nextUser = {
            uid: cred.user.uid,
            email: cred.user.email,
            displayName:
              name?.trim() || cred.user.email?.split('@')[0] || 'Student',
            photoURL: cred.user.photoURL || '',
            providerId: 'password',
            isDemo: false,
          };
          setUser(nextUser);
          return nextUser;
        } catch (err) {
          const msg = formatAuthError(err);
          setAuthError(msg);
          throw new Error(msg);
        }
      }

      // Local registration fallback
      const accounts = readLocalAccounts();
      if (accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
        const msg = 'An account with this email already exists. Please Sign In instead.';
        setAuthError(msg);
        throw new Error(msg);
      }

      const newAccount = {
        uid: `local-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        password,
        college: college.trim(),
      };
      writeLocalAccounts([newAccount, ...accounts]);

      const sessionUser = {
        uid: newAccount.uid,
        email: newAccount.email,
        displayName: newAccount.name,
        college: newAccount.college,
        providerId: 'local-password',
        isDemo: true,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      return sessionUser;
    },
    [fbState]
  );

  const signInWithGoogle = useCallback(
    async (fallbackEmail = '') => {
      setAuthError('');
      if (fbState.configured && fbState.auth && fbState.googleProvider) {
        try {
          const result = await signInWithPopup(fbState.auth, fbState.googleProvider);
          return result.user;
        } catch (err) {
          const msg = formatAuthError(err);
          setAuthError(msg);
          throw new Error(msg);
        }
      }

      // Local fallback Google session when Firebase Web keys are not yet configured
      const email =
        fallbackEmail.trim() || 'aaditya2508.jadhav25@gmail.com';
      const displayName = email.split('@')[0].replace(/[._]/g, ' ');
      const sessionUser = {
        uid: `local-google-${Date.now()}`,
        email,
        displayName:
          displayName.charAt(0).toUpperCase() + displayName.slice(1),
        photoURL: '',
        providerId: 'local-google',
        isDemo: true,
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      return sessionUser;
    },
    [fbState]
  );

  const resetPassword = useCallback(
    async (email) => {
      setAuthError('');
      if (fbState.configured && fbState.auth) {
        try {
          await sendPasswordResetEmail(fbState.auth, email.trim());
          return;
        } catch (err) {
          const msg = formatAuthError(err);
          setAuthError(msg);
          throw new Error(msg);
        }
      }
      throw new Error(
        'Password reset emails require live Firebase Web Config keys.'
      );
    },
    [fbState]
  );

  const applyFirebaseConfig = useCallback((rawConfigInput) => {
    saveRuntimeFirebaseConfig(rawConfigInput);
    const next = initFirebaseServices();
    if (!next.configured) {
      clearRuntimeFirebaseConfig();
      throw new Error(
        'Invalid Firebase config. Please include both apiKey and appId.'
      );
    }
    setFbState(next);
    setAuthError('');
  }, []);

  const logout = useCallback(async () => {
    setAuthError('');
    if (fbState.configured && fbState.auth) {
      await signOut(fbState.auth);
    }
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, [fbState]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        authError,
        clearAuthError: () => setAuthError(''),
        isFirebaseConfigured: fbState.configured,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        resetPassword,
        applyFirebaseConfig,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
