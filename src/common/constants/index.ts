/**
 * Application-wide constants shared across routes, common UI primitives, and storage utilities.
 * Centralizes strings, keys, and tokens to avoid scattered magic literals.
 */

export const APP_META = {
  NAME: "Night Owl",
  SUBTITLE: "Mumbai After-Hours",
  CITY: "Mumbai",
  TAGLINE: "Curated late-evening music, comedy, food, film, and art across Mumbai.",
  FOOTER_NOTE: "Built with local JSON data for fast, offline-resilient discovery.",
} as const;

export const APP_ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
} as const;

export const LANDMARK_IDS = {
  MAIN_CONTENT: "main-content",
  EVENTS_DISCOVERY: "events-discovery",
} as const;

export const A11Y_LABELS = {
  SKIP_TO_CONTENT: "Skip to main content",
  PRIMARY_NAV: "Primary navigation",
  THEME_TOGGLE_TO_LIGHT: "Switch to light theme",
  THEME_TOGGLE_TO_DARK: "Switch to dark theme",
  OPEN_SAVED_DRAWER: "Open saved events drawer",
  HEADER_SEARCH_LABEL: "Search Mumbai events",
} as const;

export const THEME_CONFIG = {
  STORAGE_KEY: "night-owl-theme",
  ATTRIBUTE: "data-theme",
  DARK: "dark",
  LIGHT: "light",
} as const;

export const STORAGE_KEYS = {
  SAVED_EVENTS: "night-owl-saved-events",
  THEME: THEME_CONFIG.STORAGE_KEY,
} as const;

export const CURRENCY_CONFIG = {
  CODE: "INR",
  SYMBOL: "₹",
  LOCALE: "en-IN",
  FREE_LABEL: "Free",
} as const;

export const HTTP_CONFIG = {
  DEFAULT_TIMEOUT_MS: 8000,
  CONTENT_TYPE_HEADER: "Content-Type",
  APPLICATION_JSON: "application/json",
  ERROR_TIMEOUT: "Request timed out while loading data.",
  ERROR_ABORTED: "Request was cancelled.",
  ERROR_NETWORK: "Network request failed while loading data.",
  ERROR_HTTP: "Server returned an unexpected status.",
  ERROR_INVALID_JSON: "Response payload is not valid JSON.",
} as const;
