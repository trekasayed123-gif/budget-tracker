import { DataBackend } from './backend';

type Listener = () => void;
const PREFIX = 'fintrack:data:';

/** localStorage-backed stand-in used until Firebase is configured. */
export class LocalDataBackend implements DataBackend {
  private readonly listeners = new Map<string, Set<Listener>>();

  private read<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  private write(key: string, value: unknown): void {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    this.listeners.get(key)?.forEach((fn) => fn());
  }

  private subscribe(key: string, fn: Listener): () => void {
    if (!this.listeners.has(key)) this.listeners.set(key, new Set());
    this.listeners.get(key)!.add(fn);
    queueMicrotask(fn);
    return () => this.listeners.get(key)?.delete(fn);
  }

  watchCollection<T>(path: string, next: (items: (T & { id: string })[]) => void) {
    return this.subscribe(path, () => next(this.read<(T & { id: string })[]>(path, [])));
  }

  watchDoc<T>(path: string, next: (data: T | null) => void) {
    return this.subscribe(path, () => next(this.read<T | null>(path, null)));
  }

  async add(path: string, data: object): Promise<string> {
    const id = crypto.randomUUID();
    this.write(path, [...this.read<object[]>(path, []), { ...data, id, createdAt: Date.now() }]);
    return id;
  }

  async update(path: string, id: string, data: object): Promise<void> {
    const list = this.read<{ id: string }[]>(path, []);
    this.write(path, list.map((x) => (x.id === id ? { ...x, ...data } : x)));
  }

  async remove(path: string, id: string): Promise<void> {
    this.write(path, this.read<{ id: string }[]>(path, []).filter((x) => x.id !== id));
  }

  async setDoc(path: string, data: object): Promise<void> {
    this.write(path, { ...this.read<object>(path, {}), ...data });
  }
}
