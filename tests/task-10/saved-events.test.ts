import { describe, expect, it, vi } from "vitest";
import {
  createSavedEventsStore,
  parseSavedEventIds,
  reconcileSavedEventIds,
  type SavedEventsStorageAdapter,
} from "@/app/dashboard/helpers";

const VALID_CATALOG_IDS = new Set(["evt-01", "evt-02", "evt-03"]);

function createMemoryAdapter(initial?: string | null): {
  adapter: SavedEventsStorageAdapter;
  getRaw: () => string | null;
} {
  let value: string | null = initial ?? null;
  return {
    adapter: {
      read: () => value,
      write: (_key, next) => {
        value = next;
        return { ok: true };
      },
    },
    getRaw: () => value,
  };
}

describe("saved-events resilience & sync (task-10)", () => {
  it("handles invalid, non-array, and duplicate localStorage payloads safely", () => {
    expect(parseSavedEventIds(null)).toEqual([]);
    expect(parseSavedEventIds("{not-valid-json")).toEqual([]);
    expect(parseSavedEventIds('{"id":"evt-01"}')).toEqual([]);
    expect(
      parseSavedEventIds('["evt-01", 42, "", "  evt-01  ", "evt-02"]')
    ).toEqual(["evt-01", "evt-02"]);
  });

  it("drops unknown saved IDs on hydration and persists cleaned list", () => {
    const { adapter, getRaw } = createMemoryAdapter(
      '["evt-01", "ghost-999", "evt-03", "stale-event"]'
    );
    const store = createSavedEventsStore(adapter);

    store.hydrateFromStorage(VALID_CATALOG_IDS);

    expect(store.getSnapshot()).toEqual({
      ids: ["evt-01", "evt-03"],
      storageRestricted: false,
    });
    expect(getRaw()).toBe('["evt-01","evt-03"]');
    expect(
      reconcileSavedEventIds(["evt-01", "unknown", "evt-01"], VALID_CATALOG_IDS)
    ).toEqual(["evt-01"]);
  });

  it("falls back to in-memory state when localStorage is blocked", () => {
    const blockedAdapter: SavedEventsStorageAdapter = {
      read: () => null,
      write: () => ({ ok: false, reason: "unavailable" }),
    };
    const store = createSavedEventsStore(blockedAdapter);

    store.hydrateFromStorage(VALID_CATALOG_IDS);
    store.toggle("evt-01", VALID_CATALOG_IDS);
    store.toggle("evt-02", VALID_CATALOG_IDS);

    expect(store.getSnapshot()).toEqual({
      ids: ["evt-01", "evt-02"],
      storageRestricted: true,
    });

    store.remove("evt-01");
    expect(store.getSnapshot().ids).toEqual(["evt-02"]);
  });

  it("retains in-memory saves and flags warning when localStorage quota is full", () => {
    const quotaAdapter: SavedEventsStorageAdapter = {
      read: () => '["evt-01"]',
      write: () => ({ ok: false, reason: "quota" }),
    };
    const store = createSavedEventsStore(quotaAdapter);

    store.hydrateFromStorage(VALID_CATALOG_IDS);
    store.toggle("evt-02", VALID_CATALOG_IDS);

    expect(store.getSnapshot()).toEqual({
      ids: ["evt-01", "evt-02"],
      storageRestricted: true,
    });
  });

  it("handles rapid consecutive toggles and cross-tab sync cleanly", () => {
    const { adapter } = createMemoryAdapter(null);
    const store = createSavedEventsStore(adapter);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.hydrateFromStorage(VALID_CATALOG_IDS);
    // Rapid triple-click on evt-01 leaves it saved; evt-02 saved; evt-999 ignored
    store.toggle("evt-01", VALID_CATALOG_IDS);
    store.toggle("evt-01", VALID_CATALOG_IDS);
    store.toggle("evt-01", VALID_CATALOG_IDS);
    store.toggle("evt-02", VALID_CATALOG_IDS);
    store.toggle("evt-999", VALID_CATALOG_IDS);

    expect(store.getSnapshot().ids).toEqual(["evt-01", "evt-02"]);
    expect(listener).toHaveBeenCalled();

    // Simulate external tab storage update removing evt-01 and adding evt-03
    store.syncFromExternalValue('["evt-03","unknown-id"]', VALID_CATALOG_IDS);
    expect(store.getSnapshot().ids).toEqual(["evt-03"]);

    store.clear();
    expect(store.getSnapshot().ids).toEqual([]);
    unsubscribe();
  });
});
