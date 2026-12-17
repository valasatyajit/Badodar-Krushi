importScripts('https://www.gstatic.com/firebasejs/11.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.0.0/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: 'AIzaSyCVVKokvqSRJIj18-5xr9vCHo6ZdOTcBds',
  authDomain: 'badodar-krushi.firebaseapp.com',
  projectId: 'badodar-krushi',
  storageBucket: 'badodar-krushi.firebasestorage.app',
  messagingSenderId: '1054897746116',
  appId: '1:1054897746116:web:b0848b2ffdcb5d77225991',
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = (payload.notification && payload.notification.title) || 'બડોદર કૃષિ માહિતી';
  const body =
    (payload.notification && payload.notification.body) ||
    'નવી હવામાન અથવા કૃષિ માહિતી પ્રકાશિત થઈ છે.';
  self.registration.showNotification(title, {
    body,
    data: payload.data || {},
  });
});
