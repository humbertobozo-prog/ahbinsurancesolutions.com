const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface StoredDraftEnvelope<T> {
  v: 1;
  savedAt: number;
  data: T;
}

export const readDraft = <T>(key: string, maxAgeMs = DEFAULT_TTL_MS): T | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredDraftEnvelope<T>>;
    if (!parsed || parsed.v !== 1 || typeof parsed.savedAt !== 'number' || !parsed.data) {
      window.localStorage.removeItem(key);
      return null;
    }
    if (Date.now() - parsed.savedAt > maxAgeMs) {
      window.localStorage.removeItem(key);
      return null;
    }
    return parsed.data;
  } catch {
    return null;
  }
};

export const writeDraft = <T>(key: string, data: T): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const envelope: StoredDraftEnvelope<T> = {
      v: 1,
      savedAt: Date.now(),
      data,
    };
    window.localStorage.setItem(key, JSON.stringify(envelope));
    return true;
  } catch {
    return false;
  }
};

export const clearDraft = (key: string): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors (private browsing / restricted iframe)
  }
};
