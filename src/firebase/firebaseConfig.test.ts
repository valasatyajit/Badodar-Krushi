import test from 'node:test';
import assert from 'node:assert/strict';
import { BADODAR_DEFAULT_CONFIG, resolveFirebaseConfig } from './firebaseConfig';

test('resolveFirebaseConfig ignores malformed env overrides like test strings or numbers', () => {
  const cfg = resolveFirebaseConfig({
    VITE_FIREBASE_API_KEY: 'satyajit',
    VITE_FIREBASE_PROJECT_ID: '712',
    VITE_FIREBASE_AUTH_DOMAIN: 'bad',
    VITE_FIREBASE_APP_ID: '123',
  });

  assert.deepEqual(cfg, BADODAR_DEFAULT_CONFIG);
  assert.ok(cfg.firestoreDatabaseId.length > 0);
});

test('resolveFirebaseConfig accepts valid Firebase config overrides', () => {
  const cfg = resolveFirebaseConfig({
    VITE_FIREBASE_API_KEY: 'AIzaSyDummyValidFirebaseKeyValue12345',
    VITE_FIREBASE_PROJECT_ID: 'badodar-prod-app',
    VITE_FIREBASE_AUTH_DOMAIN: 'badodar-prod-app.firebaseapp.com',
    VITE_FIREBASE_DATABASE_ID: 'custom-db-id',
    VITE_FIREBASE_STORAGE_BUCKET: 'badodar-prod-app.firebasestorage.app',
    VITE_FIREBASE_MESSAGING_SENDER_ID: '987654321012',
    VITE_FIREBASE_APP_ID: '1:987654321012:web:abcdef1234567890',
    VITE_FIREBASE_MEASUREMENT_ID: 'G-TEST123456',
  });

  assert.equal(cfg.apiKey, 'AIzaSyDummyValidFirebaseKeyValue12345');
  assert.equal(cfg.projectId, 'badodar-prod-app');
  assert.equal(cfg.firestoreDatabaseId, 'custom-db-id');
  assert.equal(cfg.measurementId, 'G-TEST123456');
});
