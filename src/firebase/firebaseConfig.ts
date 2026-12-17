export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
}

export const BADODAR_DEFAULT_CONFIG: FirebaseWebConfig = {
  apiKey: 'AIzaSyCVVKokvqSRJIj18-5xr9vCHo6ZdOTcBds',
  authDomain: 'badodar-krushi.firebaseapp.com',
  projectId: 'badodar-krushi',
  storageBucket: 'badodar-krushi.firebasestorage.app',
  messagingSenderId: '1054897746116',
  appId: '1:1054897746116:web:b0848b2ffdcb5d77225991',
  measurementId: 'G-3XPQP53BMW',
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
  };
}
