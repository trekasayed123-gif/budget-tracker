import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { DataBackend } from './backend';
import { getFirebase } from './firebase';

export class FirebaseDataBackend implements DataBackend {
  private readonly db = getFirebase().db;

  watchCollection<T>(path: string, next: (items: (T & { id: string })[]) => void, error?: (e: unknown) => void) {
    return onSnapshot(
      collection(this.db, path),
      (snap) => next(snap.docs.map((d) => ({ id: d.id, ...(d.data() as object) }) as T & { id: string })),
      error,
    );
  }

  watchDoc<T>(path: string, next: (data: T | null) => void, error?: (e: unknown) => void) {
    return onSnapshot(doc(this.db, path), (snap) => next(snap.exists() ? (snap.data() as T) : null), error);
  }

  async add(path: string, data: object): Promise<string> {
    const ref = await addDoc(collection(this.db, path), { ...data, createdAt: Date.now() });
    return ref.id;
  }

  update(path: string, id: string, data: object): Promise<void> {
    return updateDoc(doc(this.db, path, id), data as Record<string, unknown>);
  }

  remove(path: string, id: string): Promise<void> {
    return deleteDoc(doc(this.db, path, id));
  }

  setDoc(path: string, data: object): Promise<void> {
    return setDoc(doc(this.db, path), data, { merge: true });
  }
}
