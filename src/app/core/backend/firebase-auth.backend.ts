import {
  EmailAuthProvider,
  GoogleAuthProvider,
  User,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { AppUser } from '../models';
import { AuthBackend } from './backend';
import { getFirebase } from './firebase';

const toAppUser = (u: User): AppUser => ({
  uid: u.uid,
  displayName: u.displayName ?? '',
  email: u.email ?? '',
  photoURL: u.photoURL ?? '',
  hasPassword: u.providerData.some((p) => p.providerId === 'password'),
});

export class FirebaseAuthBackend implements AuthBackend {
  private readonly auth = getFirebase().auth;

  onChange(cb: (user: AppUser | null) => void): () => void {
    return onAuthStateChanged(this.auth, (u) => cb(u ? toAppUser(u) : null));
  }

  current(): AppUser | null {
    return this.auth.currentUser ? toAppUser(this.auth.currentUser) : null;
  }

  async register(name: string, email: string, password: string): Promise<void> {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(cred.user, { displayName: name });
  }

  async login(email: string, password: string, remember: boolean): Promise<void> {
    await setPersistence(this.auth, remember ? browserLocalPersistence : browserSessionPersistence);
    await signInWithEmailAndPassword(this.auth, email, password);
  }

  async loginWithGoogle(): Promise<void> {
    await signInWithPopup(this.auth, new GoogleAuthProvider());
  }

  logout(): Promise<void> {
    return signOut(this.auth);
  }

  sendPasswordReset(email: string): Promise<void> {
    return sendPasswordResetEmail(this.auth, email);
  }

  async updateDisplayName(name: string): Promise<void> {
    if (this.auth.currentUser) await updateProfile(this.auth.currentUser, { displayName: name });
  }

  async changePassword(current: string, next: string): Promise<void> {
    const user = this.auth.currentUser;
    if (!user || !user.email) throw { code: 'auth/requires-recent-login' };
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
    await updatePassword(user, next);
  }
}
