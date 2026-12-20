"use client";

import { useCallback, useMemo, useState } from "react";
import { filterAndSortEvents } from "@/modules/config/validators";
import type {
  CategoryFilterValue,
  DateFilterValue,
  EventClientModel,
  EventFilterState,
} from "@/modules/domain/interfaces";
import { DEFAULT_EVENT_FILTERS } from "./filterStateHelper";

export interface UseEventFiltersOptions {
  events: ReadonlyArray<EventClientModel>;
  referenceDate: Date;
  searchQuery: string;
  onResetSearch: (defaultSearch: string) => void;
}

export interface UseEventFiltersResult {
  filters: EventFilterState;
  visibleEvents: ReadonlyArray<EventClientModel>;
  setCategory: (category: CategoryFilterValue) => void;
  setDateRange: (dateRange: DateFilterValue) => void;
  setMaxPrice: (maxPrice: number) => void;
  setFreeOnly: (freeOnly: boolean) => void;
  handleClearAllFilters: () => void;
}

/**
 * Manages dashboard event filter state (`category`, `dateRange`, `maxPrice`, `freeOnly`),
 * combines it with external `searchQuery`, and derives chronologically sorted `visibleEvents`.
 */
export function useEventFilters({
  events,
  referenceDate,
  searchQuery,
  onResetSearch,
}: UseEventFiltersOptions): UseEventFiltersResult {
  const [category, setCategory] = useState<CategoryFilterValue>(
    DEFAULT_EVENT_FILTERS.category
  );
  const [dateRange, setDateRange] = useState<DateFilterValue>(
    DEFAULT_EVENT_FILTERS.dateRange
  );
  const [maxPrice, setMaxPrice] = useState<number>(
    DEFAULT_EVENT_FILTERS.maxPrice
  );
  const [freeOnly, setFreeOnly] = useState<boolean>(
    DEFAULT_EVENT_FILTERS.freeOnly
  );

  const handleClearAllFilters = useCallback((): void => {
    onResetSearch(DEFAULT_EVENT_FILTERS.search);
    setCategory(DEFAULT_EVENT_FILTERS.category);
    setDateRange(DEFAULT_EVENT_FILTERS.dateRange);
    setMaxPrice(DEFAULT_EVENT_FILTERS.maxPrice);
    setFreeOnly(DEFAULT_EVENT_FILTERS.freeOnly);
  }, [onResetSearch]);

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
    () => filterAndSortEvents(events, filters, referenceDate),
    [events, filters, referenceDate]
  );

  return {
    filters,
    visibleEvents,
    setCategory,
    setDateRange,
    setMaxPrice,
    setFreeOnly,
    handleClearAllFilters,
  };
}
