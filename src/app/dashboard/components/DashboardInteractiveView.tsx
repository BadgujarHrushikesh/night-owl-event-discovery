"use client";

import { useEffect, useMemo, useState } from "react";
import { DASHBOARD_FILTER_COPY } from "@/app/dashboard/constants";
import { useClientLocalDate } from "@/app/dashboard/helpers";
import { DATE_FILTER_KEYS, DOMAIN_LIMITS } from "@/modules/config";
import type { EventClientModel, EventFilterState } from "@/modules/domain/interfaces";
import { filterAndSortEvents } from "@/modules/domain/validators";
import { useDashboardUI } from "./DashboardUIContext";
import { EventGrid } from "./EventGrid";

export interface DashboardInteractiveViewProps {
  initialEvents: ReadonlyArray<EventClientModel>;
  serverNowIso: string;
}

/**
 * Client coordinator for the streamed dashboard feed.
 * Uses `useClientLocalDate` for zero hydration mismatch and local-timezone accuracy.
 */
export function DashboardInteractiveView({
  initialEvents,
  serverNowIso,
}: DashboardInteractiveViewProps) {
  const { searchQuery, setSavedCount } = useDashboardUI();
  const referenceDate = useClientLocalDate(serverNowIso);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setSavedCount(savedIds.size);
  }, [savedIds, setSavedCount]);

  const handleToggleSave = (eventId: string): void => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(eventId)) {
        next.delete(eventId);
      } else {
        next.add(eventId);
      }
      return next;
    });
  };

  const visibleEvents = useMemo(() => {
    const baseFilters: EventFilterState = {
      search: searchQuery,
      category: "all",
      dateRange: DATE_FILTER_KEYS.ANY,
      maxPrice: DOMAIN_LIMITS.MAX_PRICE_INR,
      freeOnly: false,
    };
    return filterAndSortEvents(initialEvents, baseFilters, referenceDate);
  }, [initialEvents, referenceDate, searchQuery]);

  const countWord =
    visibleEvents.length === 1
      ? DASHBOARD_FILTER_COPY.EVENT_SINGULAR
      : DASHBOARD_FILTER_COPY.EVENT_PLURAL;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {DASHBOARD_FILTER_COPY.SECTION_HEADING}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {DASHBOARD_FILTER_COPY.SECTION_SUBHEADING}
          </p>
        </div>

        <p
          aria-live="polite"
          className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted"
        >
          {DASHBOARD_FILTER_COPY.SHOWING_PREFIX}{" "}
          <span className="font-mono font-bold text-foreground">
            {visibleEvents.length}
          </span>{" "}
          {countWord} • {DASHBOARD_FILTER_COPY.SORTED_BY_LABEL}
        </p>
      </div>

      <EventGrid
        events={visibleEvents}
        savedIds={savedIds}
        onToggleSave={handleToggleSave}
        referenceDate={referenceDate}
      />
    </div>
  );
}
