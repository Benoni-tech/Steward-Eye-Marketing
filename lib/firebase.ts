import 'server-only';
import type { App } from 'firebase-admin/app';
import { env } from './env';

/**
 * One Firebase Admin connection for the whole server: Firestore (data), Auth (admin sign in) and Storage (images).
 * The site is hosted on Hostinger, so it signs in to Firebase with the service account key from the environment.
 */
let appPromise: Promise<App> | null = null;

export const firebaseConfigured = () => {
  const e = env();
  return !!(e.FIREBASE_PROJECT_ID && e.FIREBASE_CLIENT_EMAIL && e.FIREBASE_PRIVATE_KEY);
};

export function firebaseApp(): Promise<App> {
  if (!appPromise) {
    appPromise = (async () => {
      const { initializeApp, getApps, cert } = await import('firebase-admin/app');
      const e = env();
      if (getApps().length) return getApps()[0]!;
      return initializeApp({
        credential: cert({ projectId: e.FIREBASE_PROJECT_ID, clientEmail: e.FIREBASE_CLIENT_EMAIL, privateKey: e.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') }),
        projectId: e.FIREBASE_PROJECT_ID,
        storageBucket: e.FIREBASE_STORAGE_BUCKET || `${e.FIREBASE_PROJECT_ID}.firebasestorage.app`,
      });
    })();
  }
  return appPromise;
}
