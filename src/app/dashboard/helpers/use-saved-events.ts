"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { STORAGE_KEYS } from "@/common/constants";
import type { EventClientModel } from "@/modules/domain/interfaces";
import { sharedSavedEventsStore } from "./saved-events.helper";

export interface UseSavedEventsResult {
  savedIds: ReadonlySet<string>;
  savedEvents: ReadonlyArray<EventClientModel>;
  savedCount: number;
  storageWarning: boolean;
  isSaved: (eventId: string) => boolean;
  toggleSave: (eventId: string) => void;
  removeSaved: (eventId: string) => void;
  clearSaved: () => void;
}

/**
 * Manages saved/bookmarked events with `localStorage` persistence, unknown-ID cleanup,
 * cross-tab `storage` synchronization, and graceful in-memory fallback when storage fails.
 */
export function useSavedEvents(
  catalogEvents: ReadonlyArray<EventClientModel>
): UseSavedEventsResult {
  const snapshot = useSyncExternalStore(
    sharedSavedEventsStore.subscribe,
    sharedSavedEventsStore.getSnapshot,
    sharedSavedEventsStore.getServerSnapshot
  );

  const validIdSet = useMemo(
    () => new Set(catalogEvents.map((event) => event.id)),
    [catalogEvents]
  );

  // Hydrate & reconcile unknown IDs on mount or catalog update, and sync across tabs.
  useEffect(() => {
    sharedSavedEventsStore.hydrateFromStorage(validIdSet);

    const handleStorage = (event: StorageEvent): void => {
      if (event.key === STORAGE_KEYS.SAVED_EVENTS) {
        sharedSavedEventsStore.syncFromExternalValue(event.newValue, validIdSet);
      } else if (event.key === null) {
        // Storage cleared across tabs
        sharedSavedEventsStore.syncFromExternalValue(null, validIdSet);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [validIdSet]);

  const savedIds = useMemo(() => new Set(snapshot.ids), [snapshot.ids]);

  const savedEvents = useMemo(() => {
    const byId = new Map(catalogEvents.map((event) => [event.id, event]));
    const ordered: EventClientModel[] = [];
    for (const id of snapshot.ids) {
      const match = byId.get(id);
      if (match) {
        ordered.push(match);
      }
    }
    return ordered;
  }, [catalogEvents, snapshot.ids]);

  const isSaved = useCallback(
    (eventId: string) => savedIds.has(eventId),
    [savedIds]
  );

  const toggleSave = useCallback(
    (eventId: string) => {
      sharedSavedEventsStore.toggle(eventId, validIdSet);
    },
    [validIdSet]
  );

  const removeSaved = useCallback((eventId: string) => {
    sharedSavedEventsStore.remove(eventId);
  }, []);

  const clearSaved = useCallback(() => {
    sharedSavedEventsStore.clear();
  }, []);

  return {
    savedIds,
    savedEvents,
    savedCount: savedEvents.length,
    storageWarning: snapshot.storageRestricted,
    isSaved,
    toggleSave,
    removeSaved,
    clearSaved,
  };
}
