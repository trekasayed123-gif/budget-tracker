/**
 * ====================================================================
 *  FIREBASE CONFIG  —  the ONLY thing missing to connect the app.
 * ====================================================================
 *  1. Firebase Console → Project settings → "Your apps" → Web app (</>)
 *  2. Copy the values of `firebaseConfig` and paste them below.
 *  3. Enable Authentication (Email/Password + Google) and Firestore.
 *  4. Publish the rules from `firestore.rules`.
 *
 *  While the values below are still the placeholders, the app runs in
 *  "local demo mode" (data kept in the browser's localStorage) so it
 *  can be tested. As soon as you paste real values it switches to
 *  Firebase automatically — no other code change is needed.
 */
export const environment = {
  firebase: {
    apiKey: 'YOUR_API_KEY',
    authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
    projectId: 'YOUR_PROJECT_ID',
    storageBucket: 'YOUR_PROJECT_ID.firebasestorage.app',
    messagingSenderId: 'YOUR_SENDER_ID',
    appId: 'YOUR_APP_ID',
  },
};

export const isFirebaseConfigured = !environment.firebase.apiKey.startsWith('YOUR_');
