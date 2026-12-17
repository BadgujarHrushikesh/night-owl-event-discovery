import { DATE_FILTER_KEYS, DOMAIN_LIMITS } from "@/modules/config";
import type { EventFilterState } from "@/modules/domain/interfaces";

/**
 * Baseline filter state showing all upcoming Mumbai events.
 */
export const DEFAULT_EVENT_FILTERS: EventFilterState = {
  search: "",
  category: "all",
  dateRange: DATE_FILTER_KEYS.ANY,
  maxPrice: DOMAIN_LIMITS.MAX_PRICE_INR,
  freeOnly: false,
};

/**
 * Returns true if any filter or search query narrows the default feed.
 */
export function hasActiveFilters(filters: EventFilterState): boolean {
  return countActiveFilters(filters) > 0;
}

/**
 * Counts active filter criteria for UI badges and reset visibility.
 */
export function countActiveFilters(filters: EventFilterState): number {
  let count = 0;
  if (filters.search.trim().length > 0) {
    count += 1;
  }
  if (filters.category !== "all") {
    count += 1;
  }
  if (filters.dateRange !== DATE_FILTER_KEYS.ANY) {
    count += 1;
  }
  if (filters.freeOnly) {
    count += 1;
  } else if (filters.maxPrice < DOMAIN_LIMITS.MAX_PRICE_INR) {
    count += 1;
  }
  return count;
}
