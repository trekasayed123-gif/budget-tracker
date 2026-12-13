export const environment = {
  production: false,
  firebase: {
    apiKey: "AIzaSyBmHgrCS1R_AGGZOCF26Ti-tWkIgVEEwCM",
    authDomain: "fintrack-8b929.firebaseapp.com",
    projectId: "fintrack-8b929",
    storageBucket: "fintrack-8b929.firebasestorage.app",
    messagingSenderId: "1076456218875",
    appId: "1:1076456218875:web:b9f143417c064877f3505e",
    measurementId: "G-FN12SW6KRV"
  }
};

export const isFirebaseConfigured = !environment.firebase.apiKey.startsWith('YOUR_');