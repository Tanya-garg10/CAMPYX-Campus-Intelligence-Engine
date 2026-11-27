const STORAGE_PREFIX = 'campyx_v1_';

export const STORAGE_KEYS = {
  USER: `${STORAGE_PREFIX}current_user`,
  COMPLAINTS: `${STORAGE_PREFIX}complaints`,
  SCHEMA_VERSION: `${STORAGE_PREFIX}schema_version`,
} as const;

export const CURRENT_SCHEMA_VERSION = '2026.11.1';

export function readJsonStorage<T>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeJsonStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('CAMPYX localStorage write failed:', err);
  }
}

export function removeStorageKey(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}
