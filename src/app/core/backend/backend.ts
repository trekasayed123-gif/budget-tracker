import { InjectionToken } from '@angular/core';
import { AppUser } from '../models';
import { isFirebaseConfigured } from '../../../environments/environment';
import { FirebaseAuthBackend } from './firebase-auth.backend';
import { FirebaseDataBackend } from './firebase-data.backend';
import { LocalAuthBackend } from './local-auth.backend';
import { LocalDataBackend } from './local-data.backend';

/** Everything the app needs from an authentication provider. */
export interface AuthBackend {
  onChange(cb: (user: AppUser | null) => void): () => void;
  current(): AppUser | null;
  register(name: string, email: string, password: string): Promise<void>;
  login(email: string, password: string, remember: boolean): Promise<void>;
  loginWithGoogle(): Promise<void>;
  logout(): Promise<void>;
  sendPasswordReset(email: string): Promise<void>;
  updateDisplayName(name: string): Promise<void>;
  changePassword(current: string, next: string): Promise<void>;
}

/** Everything the app needs from a database. Paths look like `users/{uid}/transactions`. */
export interface DataBackend {
  watchCollection<T>(path: string, next: (items: (T & { id: string })[]) => void, error?: (e: unknown) => void): () => void;
  watchDoc<T>(path: string, next: (data: T | null) => void, error?: (e: unknown) => void): () => void;
  add(path: string, data: object): Promise<string>;
  update(path: string, id: string, data: object): Promise<void>;
  remove(path: string, id: string): Promise<void>;
  /** create or merge a single document, e.g. `users/{uid}` */
  setDoc(path: string, data: object): Promise<void>;
}

export const AUTH_BACKEND = new InjectionToken<AuthBackend>('AUTH_BACKEND', {
  providedIn: 'root',
  factory: () => (isFirebaseConfigured ? new FirebaseAuthBackend() : new LocalAuthBackend()),
});

export const DATA_BACKEND = new InjectionToken<DataBackend>('DATA_BACKEND', {
  providedIn: 'root',
  factory: () => (isFirebaseConfigured ? new FirebaseDataBackend() : new LocalDataBackend()),
});
