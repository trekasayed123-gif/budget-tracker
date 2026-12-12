import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { DATA_BACKEND } from '../backend/backend';
import { DEFAULT_ALERT_THRESHOLD, TIME_ZONES } from '../constants';
import { UserProfile } from '../models';
import { AuthService } from './auth.service';

function defaults(name: string, email: string, photoURL: string): UserProfile {
  const [first = '', ...rest] = name.trim().split(/\s+/);
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return {
    firstName: first,
    lastName: rest.join(' '),
    email,
    currency: 'USD',
    timeZone: TIME_ZONES.includes(zone) ? zone : TIME_ZONES[0],
    photoURL,
    alertThreshold: DEFAULT_ALERT_THRESHOLD,
    notifications: { email: true, push: true, weekly: false },
  };
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly auth = inject(AuthService);
  private readonly data = inject(DATA_BACKEND);

  readonly profile = signal<UserProfile>(defaults('', '', ''));
  readonly currency = computed(() => this.profile().currency);
  readonly fullName = computed(() => {
    const p = this.profile();
    return `${p.firstName} ${p.lastName}`.trim() || this.auth.user()?.displayName || 'Your account';
  });
  readonly initials = computed(() => {
    const parts = this.fullName().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'U';
  });
  readonly email = computed(() => this.profile().email || this.auth.user()?.email || '');

  private readonly uid = computed(() => this.auth.user()?.uid ?? null);

  constructor() {
    effect((onCleanup) => {
      const uid = this.uid();
      if (!uid) {
        this.profile.set(defaults('', '', ''));
        return;
      }
      const user = this.auth.user()!;
      const stop = this.data.watchDoc<UserProfile>(`users/${uid}`, (doc) => {
        if (doc) {
          this.profile.set({ ...defaults(user.displayName, user.email, user.photoURL), ...doc });
        } else {
          // first sign-in: create the profile document
          const initial = defaults(user.displayName, user.email, user.photoURL);
          this.profile.set(initial);
          void this.data.setDoc(`users/${uid}`, initial);
        }
      });
      onCleanup(stop);
    });
  }

  async save(patch: Partial<UserProfile>): Promise<void> {
    const uid = this.uid();
    if (!uid) return;
    await this.data.setDoc(`users/${uid}`, patch);
  }
}
