import { AppUser } from '../models';
import { AuthBackend } from './backend';

interface StoredUser { uid: string; name: string; email: string; hash: string }
const USERS_KEY = 'fintrack:users';
const SESSION_KEY = 'fintrack:session';

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Demo authentication kept in the browser — replaced automatically once Firebase is configured. */
export class LocalAuthBackend implements AuthBackend {
  private readonly listeners = new Set<(u: AppUser | null) => void>();

  private users(): StoredUser[] {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]'); } catch { return []; }
  }
  private saveUsers(list: StoredUser[]) { localStorage.setItem(USERS_KEY, JSON.stringify(list)); }

  private setSession(uid: string | null, remember = true) {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    if (uid) (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, uid);
    this.emit();
  }

  private sessionUid(): string | null {
    return localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
  }

  private toApp(u: StoredUser): AppUser {
    return { uid: u.uid, displayName: u.name, email: u.email, photoURL: '', hasPassword: true };
  }

  current(): AppUser | null {
    const uid = this.sessionUid();
    const u = this.users().find((x) => x.uid === uid);
    return u ? this.toApp(u) : null;
  }

  private emit() { const u = this.current(); this.listeners.forEach((fn) => fn(u)); }

  onChange(cb: (user: AppUser | null) => void): () => void {
    this.listeners.add(cb);
    queueMicrotask(() => cb(this.current()));
    return () => this.listeners.delete(cb);
  }

  async register(name: string, email: string, password: string): Promise<void> {
    const users = this.users();
    if (users.some((u) => u.email === email.toLowerCase())) throw { code: 'auth/email-already-in-use' };
    const user: StoredUser = { uid: crypto.randomUUID(), name, email: email.toLowerCase(), hash: await sha256(password) };
    this.saveUsers([...users, user]);
    this.setSession(user.uid);
  }

  async login(email: string, password: string, remember: boolean): Promise<void> {
    const user = this.users().find((u) => u.email === email.toLowerCase());
    if (!user || user.hash !== (await sha256(password))) throw { code: 'auth/invalid-credential' };
    this.setSession(user.uid, remember);
  }

  async loginWithGoogle(): Promise<void> {
    throw { code: 'local/google-unavailable' };
  }

  async logout(): Promise<void> { this.setSession(null); }

  async sendPasswordReset(): Promise<void> { /* nothing to send in demo mode */ }

  async updateDisplayName(name: string): Promise<void> {
    const uid = this.sessionUid();
    this.saveUsers(this.users().map((u) => (u.uid === uid ? { ...u, name } : u)));
    this.emit();
  }

  async changePassword(current: string, next: string): Promise<void> {
    const uid = this.sessionUid();
    const user = this.users().find((u) => u.uid === uid);
    if (!user || user.hash !== (await sha256(current))) throw { code: 'auth/invalid-credential' };
    const hash = await sha256(next);
    this.saveUsers(this.users().map((u) => (u.uid === uid ? { ...u, hash } : u)));
  }
}
