import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics, isSupported as isAnalyticsSupported, Analytics } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getMessaging, isSupported as isMessagingSupported, Messaging } from 'firebase/messaging';
import { getStorage } from 'firebase/storage';
import { resolveFirebaseConfig } from './firebaseConfig';

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : ({} as Record<string, string>);

export const firebaseConfig = resolveFirebaseConfig(env);

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const storage = getStorage(app);

let analyticsPromise: Promise<Analytics | null> | null = null;
export function getSafeAnalytics(): Promise<Analytics | null> {
  if (typeof window === 'undefined' || env.VITE_ENABLE_FIREBASE_ANALYTICS !== 'true') {
    return Promise.resolve(null);
  }
  if (!analyticsPromise) {
    analyticsPromise = isAnalyticsSupported()
      .then((supported) => (supported ? getAnalytics(app) : null))
      .catch(() => null);
  }
  return analyticsPromise;
}

let messagingPromise: Promise<Messaging | null> | null = null;
export function getSafeMessaging(): Promise<Messaging | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (!messagingPromise) {
    messagingPromise = isMessagingSupported()
      .then((supported) => (supported ? getMessaging(app) : null))
      .catch(() => null);
  }
  return messagingPromise;
}

export async function testFirestoreConnection(): Promise<{ online: boolean; message?: string }> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { online: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const code = (error as { code?: string })?.code || '';
    if (
      code === 'unavailable' ||
      code === 'not-found' ||
      code === 'failed-precondition' ||
      message.includes('the client is offline') ||
      message.includes('not found')
    ) {
      return { online: false, message };
    }
    // A permission-denied response from Firestore server confirms live network connectivity
    return { online: true };
  }
}
