import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, initializeFirestore } from 'firebase/firestore';
import { environment } from '../../../environments/environment';

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;

/** Lazily creates the Firebase app (only called when a real config is present). */
export function getFirebase(): { app: FirebaseApp; auth: Auth; db: Firestore } {
  if (!app) {
    app = getApps().length ? getApp() : initializeApp(environment.firebase);
    auth = getAuth(app);
    db = initializeFirestore(app, { ignoreUndefinedProperties: true });
  }
  return { app, auth: auth!, db: db! };
}
