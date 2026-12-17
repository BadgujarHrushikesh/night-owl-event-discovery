/**
 * Data and domain module configuration.
 * Keeps data-source paths, simulated latency, status error maps, and domain enums separate from UI components.
 */

export const DATA_SOURCE_CONFIG = {
  EVENTS_PUBLIC_URL: "/data/events.json",
  EVENTS_DISK_PATH_SEGMENTS: ["public", "data", "events.json"] as const,
  /**
   * 2.2s simulated latency used by the common fetch service so the dashboard
   * visibly demonstrates realistic skeleton loading UX while staying within 2-3s.
   */
  SIMULATED_API_DELAY_MS: 2200,
  FALLBACK_EVENT_IMAGE: "/images/events/fallback-night-owl.svg",
  DEFAULT_CITY: "Mumbai",
  LOCAL_JSON_SOURCE: "local-json",
} as const;

export const DATA_ENDPOINTS = {
  EVENTS: "/data/events.json",
} as const;

export const DATA_HEADERS = {
  ACCEPT: "Accept",
  APPLICATION_JSON: "application/json",
  CLIENT_SOURCE_HEADER: "X-Night-Owl-Client",
  CLIENT_SOURCE_VALUE: "web-dashboard",
} as const;

export const SERVICE_ERROR_CODES = {
  BAD_REQUEST: "BAD_REQUEST",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  TIMEOUT: "TIMEOUT",
  SERVER_ERROR: "SERVER_ERROR",
  NETWORK_ERROR: "NETWORK_ERROR",
  INVALID_RESPONSE: "INVALID_RESPONSE",
  UNKNOWN: "UNKNOWN",
} as const;

export interface ServiceStatusErrorEntry {
  code: string;
  message: string;
}

export const SERVICE_STATUS_ERROR_MAP: Record<number, ServiceStatusErrorEntry> = {
  400: {
    code: SERVICE_ERROR_CODES.BAD_REQUEST,
    message: "Invalid events request parameters.",
  },
  401: {
    code: SERVICE_ERROR_CODES.UNAUTHORIZED,
    message: "Authentication required to load events.",
  },
  403: {
    code: SERVICE_ERROR_CODES.FORBIDDEN,
    message: "Access denied while loading events.",
  },
  404: {
    code: SERVICE_ERROR_CODES.NOT_FOUND,
    message: "Events dataset endpoint was not found.",
  },
  408: {
    code: SERVICE_ERROR_CODES.TIMEOUT,
    message: "Loading events timed out.",
  },
  500: {
    code: SERVICE_ERROR_CODES.SERVER_ERROR,
    message: "Events source encountered an internal error.",
  },
  502: {
    code: SERVICE_ERROR_CODES.SERVER_ERROR,
    message: "Events gateway received an invalid response.",
  },
  503: {
    code: SERVICE_ERROR_CODES.SERVER_ERROR,
    message: "Events source is temporarily unavailable.",
  },
};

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
