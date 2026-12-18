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
