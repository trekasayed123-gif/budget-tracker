import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AUTH_BACKEND } from '../backend/backend';
import { AppUser } from '../models';
import { isFirebaseConfigured } from '../../../environments/environment';

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Incorrect email or password.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/user-not-found': 'No account found with that email.',
  'auth/wrong-password': 'Incorrect email or password.',
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/weak-password': 'Choose a stronger password (at least 8 characters).',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Check your connection and try again.',
  'auth/popup-closed-by-user': 'The Google sign-in window was closed before finishing.',
  'auth/cancelled-popup-request': 'The Google sign-in window was closed before finishing.',
  'auth/popup-blocked': 'Your browser blocked the Google sign-in popup.',
  'auth/requires-recent-login': 'Please sign in again to perform this action.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled in the Firebase console.',
  'local/google-unavailable': 'Google sign-in becomes available once Firebase is connected.',
};

export function authErrorMessage(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  return MESSAGES[code] ?? 'Something went wrong. Please try again.';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly backend = inject(AUTH_BACKEND);
  private readonly router = inject(Router);

  readonly user = signal<AppUser | null>(null);
  readonly isAuthenticated = computed(() => this.user() !== null);
  /** true while the app runs on the local demo backend instead of Firebase */
  readonly demoMode = !isFirebaseConfigured;

  /** Resolves once the first auth state is known (used by route guards). */
  readonly ready: Promise<void>;

  constructor() {
    let resolveReady!: () => void;
    this.ready = new Promise<void>((r) => (resolveReady = r));
    this.backend.onChange((u) => {
      this.user.set(u);
      resolveReady();
    });
  }

  async register(name: string, email: string, password: string): Promise<void> {
    await this.backend.register(name, email, password);
    this.user.set(this.backend.current());
  }

  login(email: string, password: string, remember: boolean): Promise<void> {
    return this.backend.login(email, password, remember);
  }

  loginWithGoogle(): Promise<void> {
    return this.backend.loginWithGoogle();
  }

  sendPasswordReset(email: string): Promise<void> {
    return this.backend.sendPasswordReset(email);
  }

  async updateDisplayName(name: string): Promise<void> {
    await this.backend.updateDisplayName(name);
    this.user.set(this.backend.current());
  }

  changePassword(current: string, next: string): Promise<void> {
    return this.backend.changePassword(current, next);
  }

  async logout(): Promise<void> {
    await this.backend.logout();
    await this.router.navigate(['/login']);
  }
}
