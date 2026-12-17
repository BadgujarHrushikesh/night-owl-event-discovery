/**
 * Data and domain module configuration.
 * Keeps data-source paths, simulated API latency, and domain enums separate from UI components.
 */

export const DATA_SOURCE_CONFIG = {
  EVENTS_PUBLIC_URL: "/data/events.json",
  EVENTS_DISK_PATH_SEGMENTS: ["public", "data", "events.json"] as const,
  /**
   * 2.2s simulated API delay used by the common fetch service so the dashboard
   * visibly demonstrates realistic skeleton loading UX while staying within 2-3s.
   */
  SIMULATED_API_DELAY_MS: 2200,
  FALLBACK_EVENT_IMAGE: "/images/events/fallback-night-owl.svg",
  DEFAULT_CITY: "Mumbai",
} as const;

export const API_ENDPOINTS = {
  EVENTS: "/data/events.json",
} as const;

export const CATEGORY_KEYS = {
  MUSIC: "music",
  COMEDY: "comedy",
  FOOD: "food",
  FILM: "film",
  ART: "art",
} as const;

export const DATE_FILTER_KEYS = {
  ANY: "any",
  TODAY: "today",
  THIS_WEEKEND: "this-weekend",
  THIS_MONTH: "this-month",
} as const;

export const DOMAIN_LIMITS = {
  MIN_EVENTS_REQUIRED: 16,
  MIN_PRICE_INR: 0,
  MAX_PRICE_INR: 3000,
  PRICE_STEP_INR: 100,
} as const;
