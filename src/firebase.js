import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const RUNTIME_CONFIG_KEY = 'careerconnect_firebase_runtime_config_v1';

const isPlaceholder = (val) =>
  !val || val.startsWith('your_') || val === 'API_KEY' || val === 'APP_ID';

function readRuntimeConfig() {
  try {
    const raw = localStorage.getItem(RUNTIME_CONFIG_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getActiveFirebaseConfig() {
  const runtime = readRuntimeConfig();
  const envConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain:
      import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'inspiron-5ba80.firebaseapp.com',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'inspiron-5ba80',
    storageBucket:
      import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
      'inspiron-5ba80.firebasestorage.app',
    messagingSenderId:
      import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '583337100407',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
  };

  if (!isPlaceholder(envConfig.apiKey) && !isPlaceholder(envConfig.appId)) {
    return envConfig;
  }

  if (runtime && !isPlaceholder(runtime.apiKey) && !isPlaceholder(runtime.appId)) {
    return {
      ...envConfig,
      ...runtime,
    };
  }

  return envConfig;
}

export function saveRuntimeFirebaseConfig(config) {
  localStorage.setItem(RUNTIME_CONFIG_KEY, JSON.stringify(config));
}

export function clearRuntimeFirebaseConfig() {
  localStorage.removeItem(RUNTIME_CONFIG_KEY);
}

export function initFirebaseServices() {
  const config = getActiveFirebaseConfig();
  const configured =
    !isPlaceholder(config.apiKey) && !isPlaceholder(config.appId);

  if (!configured) {
    return {
      app: null,
      auth: null,
      db: null,
      googleProvider: null,
      configured: false,
      config,
    };
  }

  const app = getApps().length ? getApp() : initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });

  return { app, auth, db, googleProvider, configured: true, config };
}

const initial = initFirebaseServices();
export const isFirebaseConfigured = initial.configured;
export const auth = initial.auth;
export const db = initial.db;
export const googleProvider = initial.googleProvider;
export const firebaseConfig = initial.config;
