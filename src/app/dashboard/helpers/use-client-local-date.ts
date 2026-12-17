"use client";

import { useMemo, useSyncExternalStore } from "react";

function subscribeToDayBoundary(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onVisibilityChange = (): void => {
    if (document.visibilityState === "visible") {
      onStoreChange();
    }
  };
  document.addEventListener("visibilitychange", onVisibilityChange);
  return () => {
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

function getLocalDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns a Date matching `serverNowIso` during SSR/hydration (preventing hydration
 * mismatches) and switches to the browser's local calendar day on the client via
 * `useSyncExternalStore` without triggering cascading effect renders.
 */
export function useClientLocalDate(serverNowIso: string): Date {
  const serverDate = useMemo(() => new Date(serverNowIso), [serverNowIso]);
  const serverDayKey = useMemo(() => getLocalDayKey(serverDate), [serverDate]);

  const activeDayKey = useSyncExternalStore(
    subscribeToDayBoundary,
    () => getLocalDayKey(new Date()),
    () => serverDayKey
  );

  return useMemo(() => {
    const [year, month, day] = activeDayKey.split("-").map(Number);
    if (!year || !month || !day) {
      return serverDate;
    }
    return new Date(year, month - 1, day);
  }, [activeDayKey, serverDate]);
}
