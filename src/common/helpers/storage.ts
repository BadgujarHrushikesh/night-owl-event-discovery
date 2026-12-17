/**
 * Resilient localStorage helpers guarding against SSR, private browsing / SecurityError,
 * quota limits, and corrupted JSON payloads.
 */

export interface StorageWriteResult {
  ok: boolean;
  reason?: "unavailable" | "quota" | "unknown";
}

function getSafeStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readStorageString(key: string): string | null {
  const storage = getSafeStorage();
  if (!storage) {
    return null;
  }
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorageString(key: string, value: string): StorageWriteResult {
  const storage = getSafeStorage();
  if (!storage) {
    return { ok: false, reason: "unavailable" };
  }
  try {
    storage.setItem(key, value);
    return { ok: true };
  } catch (error) {
    if (error instanceof DOMException && error.name === "QuotaExceededError") {
      return { ok: false, reason: "quota" };
    }
    return { ok: false, reason: "unknown" };
  }
}

export function readStorageJson<TValue>(
  key: string,
  fallback: TValue,
  validate?: (candidate: unknown) => candidate is TValue
): TValue {
  const raw = readStorageString(key);
  if (raw === null) {
    return fallback;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) {
      return fallback;
    }
    return parsed as TValue;
  } catch {
    return fallback;
  }
}

export function writeStorageJson<TValue>(
  key: string,
  value: TValue
): StorageWriteResult {
  try {
    return writeStorageString(key, JSON.stringify(value));
  } catch {
    return { ok: false, reason: "unknown" };
  }
}
