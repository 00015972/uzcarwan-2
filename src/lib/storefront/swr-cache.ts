/**
 * Stale-while-revalidate in memory, per Worker instance, backed by an optional
 * store every instance shares (KV). The ERP's whole catalog takes about a
 * second to arrive, so pages don't wait for it when they have something to show:
 *
 * - younger than `fresh`: served as is;
 * - older: served at once, and refreshed in the background (`schedule`);
 * - not in memory (a fresh instance): read from the shared store first;
 * - nothing anywhere, or older than `maxStale`: loaded now, and if that fails
 *   the last good copy is served anyway.
 *
 * Only finished values are kept here, never a load in progress. On Workers a
 * request's promises die with it: one left behind by a cancelled request would
 * never settle, and every later request awaiting it would hang (error 1101).
 * So two requests that find nothing each load; that is rare and harmless.
 */

export interface CacheEntry {
  value: unknown;
  /** When the ERP sent it, in ms since the epoch. */
  at: number;
}

/** A store shared by every instance; failures in it are ignored. */
export interface SharedStore {
  get(key: string): Promise<CacheEntry | null>;
  put(key: string, entry: CacheEntry): Promise<void>;
}

export interface SwrOptions {
  /** Milliseconds a value is served without asking the ERP. */
  fresh: number;
  /** Past this age a request waits for a reload instead of getting the old value first. */
  maxStale: number;
  /** Runs work after the response; the default just starts it. */
  schedule?: (task: () => Promise<unknown>) => void;
  shared?: SharedStore;
  /** The fewest milliseconds between writes of one key to the shared store (it has a daily write quota). */
  shareEvery?: number;
  now?: () => number;
}

/**
 * Stale readers within this long of a refresh leave it alone. Past it the
 * refresh is taken as lost: Workers gives background work 30 seconds.
 */
const REFRESH_GAP = 60_000;

const startNow = (task: () => Promise<unknown>) => void task();

export function createSwrCache() {
  const entries = new Map<string, CacheEntry>();
  /** When this instance last started a background refresh of each key. */
  const refreshedAt = new Map<string, number>();
  /** When this instance last wrote each key to the shared store. */
  const sharedAt = new Map<string, number>();

  async function load<T>(key: string, loader: () => Promise<T>, options: SwrOptions): Promise<T> {
    const now = options.now ?? Date.now;
    const value = await loader();
    const entry = { value, at: now() };
    entries.set(key, entry);
    const { shared } = options;
    if (shared && now() - (sharedAt.get(key) ?? 0) >= (options.shareEvery ?? 0)) {
      sharedAt.set(key, now());
      (options.schedule ?? startNow)(() => shared.put(key, entry).catch(() => undefined));
    }
    return value;
  }

  async function get<T>(key: string, loader: () => Promise<T>, options: SwrOptions): Promise<T> {
    const now = options.now ?? Date.now;
    let hit = entries.get(key);
    if (!hit && options.shared) {
      const remote = await options.shared.get(key).catch(() => null);
      if (remote) {
        hit = remote;
        entries.set(key, remote);
        // Another instance just wrote it; this one needn't write it back soon.
        sharedAt.set(key, remote.at);
      }
    }
    const age = hit ? now() - hit.at : Infinity;

    if (hit && age < options.fresh) return hit.value as T;
    if (hit && age < options.maxStale) {
      const last = refreshedAt.get(key);
      if (last === undefined || now() - last >= REFRESH_GAP) {
        refreshedAt.set(key, now());
        (options.schedule ?? startNow)(() => load(key, loader, options).catch(() => undefined));
      }
      return hit.value as T;
    }
    try {
      return await load(key, loader, options);
    } catch (error) {
      if (hit) return hit.value as T;
      throw error;
    }
  }

  return { get };
}
