"use client";

import { useEffect, useMemo, useState } from "react";
import { DASHBOARD_FILTER_COPY } from "@/app/dashboard/constants";
import {
  DEFAULT_EVENT_FILTERS,
  useClientLocalDate,
} from "@/app/dashboard/helpers";
import type {
  CategoryFilterValue,
  DateFilterValue,
  EventClientModel,
  EventFilterState,
} from "@/modules/domain/interfaces";
import { filterAndSortEvents } from "@/modules/domain/validators";
import { useDashboardUI } from "./DashboardUIContext";
import { EmptyState } from "./EmptyState";
import { EventGrid } from "./EventGrid";
import { FilterBar } from "./FilterBar";

export interface DashboardInteractiveViewProps {
  initialEvents: ReadonlyArray<EventClientModel>;
  serverNowIso: string;
}

/**
 * Client coordinator for the streamed dashboard feed.
 * Combines Header search with FilterBar controls using AND semantics and renders
 * the custom sleepy-owl EmptyState when zero events match.
 */
export function DashboardInteractiveView({
  initialEvents,
  serverNowIso,
}: DashboardInteractiveViewProps) {
  const { searchQuery, setSearchQuery, setSavedCount } = useDashboardUI();
  const referenceDate = useClientLocalDate(serverNowIso);
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [category, setCategory] = useState<CategoryFilterValue>(
    DEFAULT_EVENT_FILTERS.category
  );
  const [dateRange, setDateRange] = useState<DateFilterValue>(
    DEFAULT_EVENT_FILTERS.dateRange
  );
  const [maxPrice, setMaxPrice] = useState<number>(DEFAULT_EVENT_FILTERS.maxPrice);
  const [freeOnly, setFreeOnly] = useState<boolean>(DEFAULT_EVENT_FILTERS.freeOnly);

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

  const handleClearAllFilters = (): void => {
    setSearchQuery(DEFAULT_EVENT_FILTERS.search);
    setCategory(DEFAULT_EVENT_FILTERS.category);
    setDateRange(DEFAULT_EVENT_FILTERS.dateRange);
    setMaxPrice(DEFAULT_EVENT_FILTERS.maxPrice);
    setFreeOnly(DEFAULT_EVENT_FILTERS.freeOnly);
  };

  const filters: EventFilterState = useMemo(
    () => ({
      search: searchQuery,
      category,
      dateRange,
      maxPrice,
      freeOnly,
    }),
    [searchQuery, category, dateRange, maxPrice, freeOnly]
  );

  const visibleEvents = useMemo(
    () => filterAndSortEvents(initialEvents, filters, referenceDate),
    [initialEvents, filters, referenceDate]
  );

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

      <FilterBar
        filters={filters}
        onCategoryChange={setCategory}
        onDateRangeChange={setDateRange}
        onMaxPriceChange={setMaxPrice}
        onFreeOnlyChange={setFreeOnly}
        onClearAll={handleClearAllFilters}
      />

      {visibleEvents.length === 0 ? (
        <EmptyState onClearFilters={handleClearAllFilters} />
      ) : (
        <EventGrid
          events={visibleEvents}
          savedIds={savedIds}
          onToggleSave={handleToggleSave}
          referenceDate={referenceDate}
        />
      )}
    </div>
  );
}
