import { CATEGORY_KEYS, DATE_FILTER_KEYS, DOMAIN_LIMITS } from "@/modules/config";

/**
 * Dashboard-specific UI copy, filter option tables, and accessibility labels.
 * Structured as lookup maps so variants can be extended without if/else sprawl.
 */

export const DASHBOARD_HEADER_COPY = {
  SEARCH_PLACEHOLDER: "Search events, venues, Bandra, jazz...",
  SAVED_BUTTON_LABEL: "Saved",
} as const;

export const DASHBOARD_HERO_COPY = {
  EYEBROW: "Tonight in Mumbai • Curated After-Hours Guide",
  TITLE_PREFIX: "Mumbai comes alive",
  TITLE_ACCENT: "after dark.",
  DESCRIPTION:
    "Discover underground indie gigs, late-night comedy cellars, midnight street-food trails, rooftop film screenings, and gallery openings across the city.",
  PRIMARY_CTA: "Explore Tonight's Events",
  SECONDARY_CTA: "View Saved Lineup",
  STAT_EVENTS_LABEL: "Curated Events",
  STAT_CITY_LABEL: "Neighborhoods",
  STAT_CITY_VALUE: "Mumbai",
  STAT_HOURS_LABEL: "Window",
  STAT_HOURS_VALUE: "6 PM – 2 AM",
} as const;

export const DASHBOARD_FILTER_COPY = {
  SECTION_HEADING: "Discover Events",
  SECTION_SUBHEADING: "Filter by mood, schedule, or budget - sorted chronologically.",
  CATEGORY_LABEL: "Category",
  ALL_CATEGORIES_LABEL: "All Vibes",
  DATE_LABEL: "When",
  MAX_PRICE_LABEL: "Max Price",
  FREE_ONLY_LABEL: "Free events only",
  FREE_ONLY_HINT: "Price slider disabled while showing free events only",
  CLEAR_FILTERS_LABEL: "Reset all filters",
  SHOWING_PREFIX: "Showing",
  EVENT_SINGULAR: "event",
  EVENT_PLURAL: "events",
  SORTED_BY_LABEL: "Sorted by upcoming date",
} as const;

export const CATEGORY_LABELS: Record<string, string> = {
  all: DASHBOARD_FILTER_COPY.ALL_CATEGORIES_LABEL,
  [CATEGORY_KEYS.MUSIC]: "Music & Gigs",
  [CATEGORY_KEYS.COMEDY]: "Comedy",
  [CATEGORY_KEYS.FOOD]: "Night Food",
  [CATEGORY_KEYS.FILM]: "Indie Film",
  [CATEGORY_KEYS.ART]: "Art & Culture",
};

export const DATE_FILTER_OPTIONS = [
  { value: DATE_FILTER_KEYS.ANY, label: "Any upcoming date" },
  { value: DATE_FILTER_KEYS.TODAY, label: "Tonight / Today" },
  { value: DATE_FILTER_KEYS.THIS_WEEKEND, label: "This weekend" },
  { value: DATE_FILTER_KEYS.THIS_MONTH, label: "This month" },
] as const;

export const DASHBOARD_PRICE_BOUNDS = {
  MIN: DOMAIN_LIMITS.MIN_PRICE_INR,
  MAX: DOMAIN_LIMITS.MAX_PRICE_INR,
  STEP: DOMAIN_LIMITS.PRICE_STEP_INR,
} as const;

export const EVENT_CARD_COPY = {
  SAVE_ACTION: "Save event",
  SAVED_ACTION: "Remove from saved",
  TODAY_BADGE: "Tonight",
  TOMORROW_BADGE: "Tomorrow",
  IMAGE_UNAVAILABLE_ALT: "Night Owl event artwork placeholder",
  FALLBACK_IMAGE: "/images/events/fallback-night-owl.svg",
} as const;

export const EMPTY_STATE_COPY = {
  TITLE: "Even the night owl couldn't spot a match",
  DESCRIPTION:
    "No Mumbai events fit your current search and filter mix. Try widening your budget, switching dates, or clearing filters.",
  ACTION_LABEL: "Clear all filters",
} as const;

export const SAVED_DRAWER_COPY = {
  TITLE: "Saved Events",
  SUBTITLE: "Your personal Mumbai night lineup, synced across tabs.",
  CLOSE_LABEL: "Close saved events drawer",
  REMOVE_LABEL: "Remove",
  EMPTY_TITLE: "Your night lineup is empty",
  EMPTY_DESCRIPTION:
    "Tap the heart button on any event card to bookmark gigs, screenings, and pop-ups for later.",
  STORAGE_WARNING:
    "Browser storage is restricted in this session; saved items remain active until you close the tab.",
} as const;

export const SKELETON_COPY = {
  STATUS_ANNOUNCEMENT: "Loading upcoming Mumbai events...",
  CARD_COUNT: 8,
} as const;
