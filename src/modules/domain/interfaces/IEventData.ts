import {
  CATEGORY_KEYS,
  DATA_SOURCE_CONFIG,
  DATE_FILTER_KEYS,
} from "@/modules/config";

/**
 * Supported Night Owl event category union derived from module config keys.
 */
export type EventCategory = (typeof CATEGORY_KEYS)[keyof typeof CATEGORY_KEYS];

/**
 * Supported date range filter options.
 */
export type DateFilterValue =
  (typeof DATE_FILTER_KEYS)[keyof typeof DATE_FILTER_KEYS];

/**
 * Category selector state including the "all" option.
 */
export type CategoryFilterValue = "all" | EventCategory;

/**
 * Lean, JSON-serializable client event model exposed to UI components.
 * Dates remain relative (`daysFromToday`) so client filters evaluate against local browser time.
 */
export interface EventClientModel {
  id: string;
  title: string;
  category: EventCategory;
  daysFromToday: number;
  startTime: string;
  venue: string;
  city: string;
  price: number;
  tags: ReadonlyArray<string>;
  image: string;
  imageAlt: string;
  description: string;
}

/**
 * Complete dashboard filter bar state combined with AND logic.
 */
export interface EventFilterState {
  search: string;
  category: CategoryFilterValue;
  dateRange: DateFilterValue;
  maxPrice: number;
  freeOnly: boolean;
}

/**
 * Input options accepted by `getEventsInformationUsecase`.
 */
export interface GetEventsInformationOptions {
  delayMs?: number;
}

/**
 * Mapped client collection returned by `getEventsInformationUsecase`.
 */
export interface EventsCollectionResult {
  events: ReadonlyArray<EventClientModel>;
  totalCount: number;
  source: typeof DATA_SOURCE_CONFIG.LOCAL_JSON_SOURCE;
  fetchedAtIso: string;
}
