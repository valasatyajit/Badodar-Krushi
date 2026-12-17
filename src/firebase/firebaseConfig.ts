import appletConfig from '../../firebase-applet-config.json';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  firestoreDatabaseId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
  oAuthClientId?: string;
}

export const BADODAR_DEFAULT_CONFIG: FirebaseWebConfig = {
  apiKey: appletConfig.apiKey,
  authDomain: appletConfig.authDomain,
  projectId: appletConfig.projectId,
  firestoreDatabaseId: appletConfig.firestoreDatabaseId,
  storageBucket: appletConfig.storageBucket,
  messagingSenderId: appletConfig.messagingSenderId,
  appId: appletConfig.appId,
  measurementId: appletConfig.measurementId || '',
  oAuthClientId: appletConfig.oAuthClientId,
};

function pickValid(
  candidate: string | undefined,
  fallback: string,
  validator: (value: string) => boolean
): string {
  const trimmed = typeof candidate === 'string' ? candidate.trim() : '';
  return trimmed && validator(trimmed) ? trimmed : fallback;
}

export function resolveFirebaseConfig(
  env: Record<string, string | undefined>
): FirebaseWebConfig {
  return {
    apiKey: pickValid(
      env.VITE_FIREBASE_API_KEY,
      BADODAR_DEFAULT_CONFIG.apiKey,
      (v) => /^AIza[0-9A-Za-z_-]{20,}$/.test(v)
    ),
    authDomain: pickValid(
      env.VITE_FIREBASE_AUTH_DOMAIN,
      BADODAR_DEFAULT_CONFIG.authDomain,
      (v) => /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(v)
    ),
    projectId: pickValid(
      env.VITE_FIREBASE_PROJECT_ID,
      BADODAR_DEFAULT_CONFIG.projectId,
      (v) => /^[a-z][a-z0-9-]{4,29}$/.test(v)
    ),
    firestoreDatabaseId: pickValid(
      env.VITE_FIREBASE_DATABASE_ID,
      BADODAR_DEFAULT_CONFIG.firestoreDatabaseId,
      (v) => /^[a-z0-9-]+$/i.test(v)
    ),
    storageBucket: pickValid(
      env.VITE_FIREBASE_STORAGE_BUCKET,
      BADODAR_DEFAULT_CONFIG.storageBucket,
      (v) => /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(v)
    ),
    messagingSenderId: pickValid(
      env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      BADODAR_DEFAULT_CONFIG.messagingSenderId,
      (v) => /^\d{6,}$/.test(v)
    ),
    appId: pickValid(
      env.VITE_FIREBASE_APP_ID,
      BADODAR_DEFAULT_CONFIG.appId,
      (v) => /^\d+:\d+:web:[a-f0-9]+$/i.test(v)
    ),
    measurementId: pickValid(
      env.VITE_FIREBASE_MEASUREMENT_ID,
      BADODAR_DEFAULT_CONFIG.measurementId,
      (v) => /^G-[A-Z0-9]+$/i.test(v)
    ),
    oAuthClientId: BADODAR_DEFAULT_CONFIG.oAuthClientId,
  };
}
