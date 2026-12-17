import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { getToken } from 'firebase/messaging';
import { auth, db, getSafeMessaging, storage } from './firebaseClient';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import {
  AgricultureArticle,
  Announcement,
  AppNotification,
  GovernmentScheme,
  MarketPrice,
  WeatherReport,
} from '../types/agriculture';

export type ContentCollectionName =
  | 'weather_reports'
  | 'agriculture_articles'
  | 'government_schemes'
  | 'market_prices'
  | 'announcements'
  | 'notifications';

export type UploadFolderName = 'weather_reports' | 'agriculture_articles' | 'announcements';

function formatTimestamp(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString().slice(0, 16).replace('T', ' ');
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function clampString(val: string | undefined, maxLen: number): string {
  return (val || '').trim().slice(0, maxLen);
}

function mapDocData<T>(id: string, data: Record<string, unknown>): T {
  return {
    ...data,
    id,
    createdAt: formatTimestamp(data.createdAt),
    updatedAt: formatTimestamp(data.updatedAt),
  } as T;
}

export async function checkIsAdminUser(uid: string): Promise<boolean> {
  const path = `admin_users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admin_users', uid));
    if (!snap.exists()) return false;
    const data = snap.data();
    return data?.active === true && data?.role === 'admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureAuthorizedAdminProfile(user: User): Promise<boolean> {
  const alreadyAdmin = await checkIsAdminUser(user.uid);
  if (alreadyAdmin) return true;

  if (!user.emailVerified || !user.email) {
    return false;
  }

  try {
    await setDoc(doc(db, 'admin_users', user.uid), {
      uid: user.uid,
      email: user.email,
      role: 'admin',
      active: true,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

export class FirestoreUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FirestoreUnavailableError';
  }
}

export async function fetchPublishedCollection<T>(
  collectionName: ContentCollectionName
): Promise<T[]> {
  try {
    const q = query(
      collection(db, collectionName),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocData<T>(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => {
        const aTime = (a as { updatedAt?: string }).updatedAt || '';
        const bTime = (b as { updatedAt?: string }).updatedAt || '';
        return bTime.localeCompare(aTime);
      });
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
      throw new FirestoreUnavailableError(message);
    }
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

export async function fetchAllAdminCollection<T>(
  collectionName: ContentCollectionName
): Promise<T[]> {
  try {
    const q = query(collection(db, collectionName), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocData<T>(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => {
        const aTime = (a as { updatedAt?: string }).updatedAt || '';
        const bTime = (b as { updatedAt?: string }).updatedAt || '';
        return bTime.localeCompare(aTime);
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

export interface AllPublishedData {
  weatherReports: WeatherReport[];
  articles: AgricultureArticle[];
  schemes: GovernmentScheme[];
  marketPrices: MarketPrice[];
  announcements: Announcement[];
  notifications: AppNotification[];
}

export async function fetchAllPublishedPortalData(): Promise<AllPublishedData> {
  const [weatherReports, articles, schemes, marketPrices, announcements, notifications] =
    await Promise.all([
      fetchPublishedCollection<WeatherReport>('weather_reports'),
      fetchPublishedCollection<AgricultureArticle>('agriculture_articles'),
      fetchPublishedCollection<GovernmentScheme>('government_schemes'),
      fetchPublishedCollection<MarketPrice>('market_prices'),
      fetchPublishedCollection<Announcement>('announcements'),
      fetchPublishedCollection<AppNotification>('notifications'),
    ]);

  return {
    weatherReports,
    articles,
    schemes,
    marketPrices,
    announcements,
    notifications,
  };
}

function stripUndefinedFields(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined && value !== '') {
      out[key] = value;
    }
  }
  return out;
}

export function sanitizeContentPayload(
  collectionName: ContentCollectionName,
  raw: Record<string, unknown>
): Record<string, unknown> {
  const lang = raw.language === 'en' ? 'en' : 'gu';
  const published = Boolean(raw.published);

  if (collectionName === 'weather_reports') {
    return stripUndefinedFields({
      title: clampString(String(raw.title || ''), 200),
      description: clampString(String(raw.description || ''), 3000),
      language: lang,
      category: 'weather',
      temperatureC: Number(raw.temperatureC ?? 0),
      rainfallMm: Math.max(0, Number(raw.rainfallMm ?? 0)),
      windKmh: Math.max(0, Number(raw.windKmh ?? 0)),
      humidityPercent: Math.min(100, Math.max(0, Number(raw.humidityPercent ?? 0))),
      warningText: clampString(String(raw.warningText || ''), 500),
      reportDate: clampString(String(raw.reportDate || ''), 30),
      imageUrl: clampString(String(raw.imageUrl || ''), 1000),
      pdfUrl: clampString(String(raw.pdfUrl || ''), 1000),
      pdfName: clampString(String(raw.pdfName || ''), 200),
      published,
    });
  }

  if (collectionName === 'agriculture_articles') {
    return stripUndefinedFields({
      title: clampString(String(raw.title || ''), 200),
      summary: clampString(String(raw.summary || ''), 500),
      description: clampString(String(raw.description || ''), 8000),
      language: lang,
      category: clampString(String(raw.category || 'groundnut'), 40),
      imageUrl: clampString(String(raw.imageUrl || ''), 1000),
      pdfUrl: clampString(String(raw.pdfUrl || ''), 1000),
      pdfName: clampString(String(raw.pdfName || ''), 200),
      published,
    });
  }

  if (collectionName === 'government_schemes') {
    const docsList = Array.isArray(raw.requiredDocuments)
      ? raw.requiredDocuments.map((d) => clampString(String(d), 160)).filter(Boolean).slice(0, 15)
      : String(raw.requiredDocuments || '')
          .split(',')
          .map((d) => clampString(d, 160))
          .filter(Boolean)
          .slice(0, 15);
    const url = clampString(String(raw.officialUrl || ''), 500);
    return stripUndefinedFields({
      title: clampString(String(raw.title || ''), 200),
      description: clampString(String(raw.description || ''), 4000),
      language: lang,
      category: clampString(String(raw.category || 'scheme'), 60),
      eligibility: clampString(String(raw.eligibility || ''), 1000),
      requiredDocuments: docsList.length > 0 ? docsList : ['Aadhaar Card'],
      officialUrl: url.startsWith('https://') ? url : `https://${url.replace(/^http:\/\//, '')}`,
      officialLabel: clampString(String(raw.officialLabel || ''), 120),
      published,
    });
  }

  if (collectionName === 'market_prices') {
    const cropName = clampString(String(raw.cropName || ''), 120);
    return stripUndefinedFields({
      title: cropName,
      description: clampString(String(raw.description || ''), 1000),
      language: lang,
      category: 'market_price',
      cropName,
      priceInr: Math.max(0, Number(raw.priceInr ?? 0)),
      unit: clampString(String(raw.unit || '20 kg'), 60),
      marketSource: clampString(String(raw.marketSource || ''), 160),
      priceDate: clampString(String(raw.priceDate || ''), 30),
      published,
    });
  }

  if (collectionName === 'announcements') {
    return stripUndefinedFields({
      title: clampString(String(raw.title || ''), 200),
      description: clampString(String(raw.description || ''), 5000),
      language: lang,
      category: 'announcement',
      imageUrl: clampString(String(raw.imageUrl || ''), 1000),
      pdfUrl: clampString(String(raw.pdfUrl || ''), 1000),
      pdfName: clampString(String(raw.pdfName || ''), 200),
      published,
    });
  }

  return stripUndefinedFields({
    title: clampString(String(raw.title || ''), 160),
    description: clampString(String(raw.description || ''), 1000),
    language: lang,
    category: 'notification',
    priority: raw.priority === 'alert' ? 'alert' : 'normal',
    published,
  });
}

export async function createAdminDocument(
  collectionName: ContentCollectionName,
  rawPayload: Record<string, unknown>
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin authentication required.');
  const payload = {
    ...sanitizeContentPayload(collectionName, rawPayload),
    createdBy: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    const docRef = await addDoc(collection(db, collectionName), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, collectionName);
  }
}

export async function updateAdminDocument(
  collectionName: ContentCollectionName,
  docId: string,
  rawPayload: Record<string, unknown>
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin authentication required.');
  const payload = {
    ...sanitizeContentPayload(collectionName, rawPayload),
    updatedAt: serverTimestamp(),
  };
  const path = `${collectionName}/${docId}`;
  try {
    await updateDoc(doc(db, collectionName, docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleAdminPublish(
  collectionName: ContentCollectionName,
  docId: string,
  published: boolean
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin authentication required.');
  const path = `${collectionName}/${docId}`;
  try {
    await updateDoc(doc(db, collectionName, docId), {
      published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminDocument(
  collectionName: ContentCollectionName,
  docId: string
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Admin authentication required.');
  const path = `${collectionName}/${docId}`;
  try {
    await deleteDoc(doc(db, collectionName, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export async function uploadAdminAttachment(
  folder: UploadFolderName,
  file: File
): Promise<{ url: string; fileName: string; kind: 'image' | 'pdf' }> {
  const isPdf = file.type === 'application/pdf';
  const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
  if (!isPdf && !isImage) {
    throw new Error('Only JPG, PNG, WebP images and PDF files are supported.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File size must be under 10 MB.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
  const storageRef = ref(storage, `uploads/${folder}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  const url = await getDownloadURL(storageRef);

  return {
    url,
    fileName: file.name,
    kind: isPdf ? 'pdf' : 'image',
  };
}

export async function registerWebPushToken(): Promise<string | null> {
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : ({} as Record<string, string>);
  const vapidKey = env.VITE_FIREBASE_VAPID_KEY;
  if (!vapidKey) return null;

  const messaging = await getSafeMessaging();
  if (!messaging || typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });
    return token || null;
  } catch {
    return null;
  }
}
