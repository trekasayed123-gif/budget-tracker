import { computed, effect, inject, signal } from '@angular/core';
import { DATA_BACKEND } from '../backend/backend';
import { AuthService } from './auth.service';

/**
 * A live, per-user Firestore sub-collection exposed as signals.
 * Path: users/{uid}/{name}. Call from a service field initializer.
 */
export function userCollection<T extends { id: string }>(name: string) {
  const auth = inject(AuthService);
  const data = inject(DATA_BACKEND);

  const items = signal<T[]>([]);
  const loading = signal(true);
  const error = signal<string | null>(null);
  const uid = computed(() => auth.user()?.uid ?? null);

  effect((onCleanup) => {
    const id = uid();
    if (!id) {
      items.set([]);
      loading.set(false);
      return;
    }
    loading.set(true);
    const stop = data.watchCollection<T>(
      `users/${id}/${name}`,
      (list) => {
        items.set(list);
        error.set(null);
        loading.set(false);
      },
      () => {
        error.set('Could not load your data. Check your connection and Firestore rules.');
        loading.set(false);
      },
    );
    onCleanup(stop);
  });

  const path = () => {
    const id = uid();
    if (!id) throw new Error('Not signed in');
    return `users/${id}/${name}`;
  };

  return {
    items,
    loading,
    error,
    add: (value: Omit<T, 'id'>) => data.add(path(), value),
    update: (id: string, value: Partial<Omit<T, 'id'>>) => data.update(path(), id, value),
    remove: (id: string) => data.remove(path(), id),
  };
}
