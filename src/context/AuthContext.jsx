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
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';

const DEMO_USER_STORAGE_KEY = 'careerconnect_demo_auth_user_v1';

const AuthContext = createContext(null);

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
      return 'This domain is not in Firebase Authorized Domains. Add "localhost" under Authentication > Settings > Authorized domains in Firebase Console.';
    case 'auth/operation-not-allowed':
      return 'This sign-in provider is not enabled in Firebase Console (inspiron-5ba80 > Authentication > Sign-in method).';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (!isFirebaseConfigured) {
      try {
        const raw = localStorage.getItem(DEMO_USER_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Student',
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
  }, []);

  const signInWithEmail = useCallback(async (email, password) => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase Web SDK config is not set in .env yet.');
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      return cred.user;
    } catch (err) {
      const msg = formatAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  const registerWithEmail = useCallback(async ({ name, email, password }) => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase Web SDK config is not set in .env yet.');
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name && name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      setUser({
        uid: cred.user.uid,
        email: cred.user.email,
        displayName: name?.trim() || cred.user.email?.split('@')[0] || 'Student',
        photoURL: cred.user.photoURL || '',
        providerId: 'password',
        isDemo: false,
      });
      return cred.user;
    } catch (err) {
      const msg = formatAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error('Firebase Web SDK config is not set in .env yet.');
    }
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err) {
      const msg = formatAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  const resetPassword = useCallback(async (email) => {
    setAuthError('');
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase Web SDK config is not set in .env yet.');
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const msg = formatAuthError(err);
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  const enterDemoSession = useCallback(({ name = 'Aarav Sharma', email = 'aarav.sharma@student.edu.in' } = {}) => {
    const demoUser = {
      uid: 'demo-student-uid',
      email,
      displayName: name,
      photoURL: '',
      providerId: 'demo',
      isDemo: true,
    };
    localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    setAuthError('');
  }, []);

  const logout = useCallback(async () => {
    setAuthError('');
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    localStorage.removeItem(DEMO_USER_STORAGE_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        authError,
        clearAuthError: () => setAuthError(''),
        isFirebaseConfigured,
        signInWithEmail,
        registerWithEmail,
        signInWithGoogle,
        resetPassword,
        enterDemoSession,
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
