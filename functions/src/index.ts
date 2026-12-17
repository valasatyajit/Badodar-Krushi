import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

initializeApp();

/**
 * Securely dispatches an FCM push notification when an authorized Admin
 * creates or publishes a document in `/notifications/{notificationId}`.
 * Service account credentials stay strictly inside Firebase Cloud Functions.
 */
export const dispatchNotificationOnPublish = onDocumentWritten(
  'notifications/{notificationId}',
  async (event) => {
    const after = event.data?.after?.data();
    const before = event.data?.before?.data();

    if (!after || after.published !== true) {
      return;
    }

    // Avoid duplicate sends if already published previously
    if (before && before.published === true) {
      return;
    }

    // Verify author is still an active Admin in Firestore
    const db = getFirestore();
    const adminSnap = await db.collection('admin_users').doc(after.createdBy).get();
    if (!adminSnap.exists || adminSnap.data()?.active !== true) {
      return;
    }

    const topic = after.language === 'en' ? 'badodar_updates_en' : 'badodar_updates_gu';

    await getMessaging().send({
      topic,
      notification: {
        title: String(after.title || 'Badodar Agriculture Portal'),
        body: String(after.description || ''),
      },
      data: {
        notificationId: event.params.notificationId,
        language: String(after.language || 'gu'),
        priority: String(after.priority || 'normal'),
      },
    });
  }
);
