import { STORAGE_KEYS } from "@/common/constants";
import {
  readStorageString,
  writeStorageString,
  type StorageWriteResult,
} from "@/common/helpers";

/**
 * Immutable snapshot returned to React `useSyncExternalStore` consumers.
 */
export interface SavedEventsSnapshot {
  ids: ReadonlyArray<string>;
  storageRestricted: boolean;
}

/**
 * Injectable storage adapter enabling pure Node/Vitest unit testing of storage failures.
 */
export interface SavedEventsStorageAdapter {
  read: (key: string) => string | null;
  write: (key: string, value: string) => StorageWriteResult;
}

export interface SavedEventsStore {
  getSnapshot: () => SavedEventsSnapshot;
  getServerSnapshot: () => SavedEventsSnapshot;
  subscribe: (listener: () => void) => () => void;
  hydrateFromStorage: (validIds?: ReadonlySet<string>) => void;
  toggle: (eventId: string, validIds?: ReadonlySet<string>) => void;
  remove: (eventId: string) => void;
  clear: () => void;
  syncFromExternalValue: (
    rawValue: string | null,
    validIds?: ReadonlySet<string>
  ) => void;
}

const SERVER_SNAPSHOT: SavedEventsSnapshot = {
  ids: [],
  storageRestricted: false,
};

const defaultBrowserAdapter: SavedEventsStorageAdapter = {
  read: readStorageString,
  write: writeStorageString,
};

/**
 * Safely parses unknown JSON/raw input into deduplicated, non-empty string IDs.
 */
export function parseSavedEventIds(raw: string | null): string[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const unique: string[] = [];
    const seen = new Set<string>();
    for (const entry of parsed) {
      if (typeof entry !== "string") {
        continue;
      }
      const trimmed = entry.trim();
      if (!trimmed || seen.has(trimmed)) {
        continue;
      }
      seen.add(trimmed);
      unique.push(trimmed);
    }
    return unique;
  } catch {
    return [];
  }
}

/**
 * Drops unknown or stale event IDs when reconciled against the loaded catalog.
 */
export function reconcileSavedEventIds(
  candidateIds: ReadonlyArray<string>,
  validIds?: ReadonlySet<string>
): string[] {
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const id of candidateIds) {
    const trimmed = id.trim();
    if (!trimmed || seen.has(trimmed)) {
      continue;
    }
    if (validIds && !validIds.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    unique.push(trimmed);
  }
  return unique;
}

function areArraysEqual(
  left: ReadonlyArray<string>,
  right: ReadonlyArray<string>
): boolean {
  if (left.length !== right.length) {
    return false;
  }
  for (let i = 0; i < left.length; i += 1) {
    if (left[i] !== right[i]) {
      return false;
    }
  }
  return true;
}

/**
 * Creates a resilient saved-events store that falls back cleanly to in-memory state
 * when `localStorage` is blocked, full (`QuotaExceededError`), or corrupt.
 */
export function createSavedEventsStore(
  adapter: SavedEventsStorageAdapter = defaultBrowserAdapter,
  storageKey: string = STORAGE_KEYS.SAVED_EVENTS
): SavedEventsStore {
  let snapshot: SavedEventsSnapshot = {
    ids: [],
    storageRestricted: false,
  };
  let hasHydrated = false;
  const listeners = new Set<() => void>();

  const emit = (): void => {
    for (const listener of listeners) {
      listener();
    }
  };

  const commit = (nextIds: string[], storageRestricted: boolean): void => {
    if (
      areArraysEqual(snapshot.ids, nextIds) &&
      snapshot.storageRestricted === storageRestricted
    ) {
      return;
    }
    snapshot = {
      ids: nextIds,
      storageRestricted,
    };
    emit();
  };

  const persistIds = (nextIds: string[]): void => {
    const writeResult = adapter.write(storageKey, JSON.stringify(nextIds));
    commit(nextIds, !writeResult.ok);
  };

  const hydrateFromStorage = (validIds?: ReadonlySet<string>): void => {
    const raw = adapter.read(storageKey);
    const parsed = parseSavedEventIds(raw);
    const reconciled = reconcileSavedEventIds(parsed, validIds);
    hasHydrated = true;

    let restricted = snapshot.storageRestricted;
    if (raw !== null && !areArraysEqual(parsed, reconciled)) {
      const cleanupWrite = adapter.write(storageKey, JSON.stringify(reconciled));
      if (!cleanupWrite.ok) {
        restricted = true;
      }
    }

    commit(reconciled, restricted);
  };

  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => SERVER_SNAPSHOT,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    hydrateFromStorage,
    toggle: (eventId, validIds) => {
      if (!hasHydrated) {
        hydrateFromStorage(validIds);
      }
      const normalized = eventId.trim();
      if (!normalized) {
        return;
      }
      if (validIds && !validIds.has(normalized)) {
        return;
      }

      const exists = snapshot.ids.includes(normalized);
      const nextIds = exists
        ? snapshot.ids.filter((id) => id !== normalized)
        : [...snapshot.ids, normalized];
      persistIds(nextIds);
    },
    remove: (eventId) => {
      const normalized = eventId.trim();
      if (!snapshot.ids.includes(normalized)) {
        return;
      }
      const nextIds = snapshot.ids.filter((id) => id !== normalized);
      persistIds(nextIds);
    },
    clear: () => {
      if (snapshot.ids.length === 0) {
        return;
      }
      persistIds([]);
    },
    syncFromExternalValue: (rawValue, validIds) => {
      const parsed = parseSavedEventIds(rawValue);
      const reconciled = reconcileSavedEventIds(parsed, validIds);
      hasHydrated = true;
      commit(reconciled, snapshot.storageRestricted);
    },
  };
}

export const sharedSavedEventsStore = createSavedEventsStore();
