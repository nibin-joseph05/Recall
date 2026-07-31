export function get<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function set<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.error(`[storageService] Failed to set key: ${key}`);
  }
}

export function remove(key: string): void {
  localStorage.removeItem(key);
}

export function clear(): void {
  localStorage.clear();
}

export const STORAGE_KEYS = {
  ONBOARDING_COMPLETE: 'recall:onboarding_complete',
  SETTINGS: 'recall:settings',
} as const;
