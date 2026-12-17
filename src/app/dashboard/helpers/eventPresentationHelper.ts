import { EVENT_CARD_COPY } from "@/app/dashboard/constants";
import { formatEventDate, formatTime12h } from "@/common/helpers";
import { CATEGORY_KEYS } from "@/modules/config";
import type { EventCategory } from "@/modules/domain/interfaces";
import { resolveEventLocalDate } from "@/modules/config/validators";

/**
 * Uniform category pill badge tokens mapped by EventCategory (avoids if/else chains).
 */
export const CATEGORY_BADGE_CLASSES: Record<EventCategory, string> = {
  [CATEGORY_KEYS.MUSIC]:
    "border-accent/40 bg-accent/20 text-lavender",
  [CATEGORY_KEYS.COMEDY]:
    "border-amber/40 bg-amber/15 text-amber-text",
  [CATEGORY_KEYS.FOOD]:
    "border-emerald-400/35 bg-emerald-500/15 text-emerald-300 [html[data-theme='light']_&]:text-emerald-800",
  [CATEGORY_KEYS.FILM]:
    "border-sky-400/35 bg-sky-500/15 text-sky-200 [html[data-theme='light']_&]:text-sky-800",
  [CATEGORY_KEYS.ART]:
    "border-pink-400/35 bg-pink-500/15 text-pink-200 [html[data-theme='light']_&]:text-pink-800",
};

export interface FormattedEventSchedule {
  dateLabel: string;
  timeLabel: string;
  isoDate: string;
}

/**
 * Formats an event's relative day offset and 24-hour start time into display strings
 * and a valid `<time dateTime>` ISO date string (`YYYY-MM-DD`).
 */
export function formatEventSchedule(
  daysFromToday: number,
  startTime: string,
  referenceDate: Date
): FormattedEventSchedule {
  const resolvedDate = resolveEventLocalDate(daysFromToday, referenceDate);
  const year = resolvedDate.getFullYear();
  const month = String(resolvedDate.getMonth() + 1).padStart(2, "0");
  const day = String(resolvedDate.getDate()).padStart(2, "0");

  return {
    dateLabel: formatEventDate(resolvedDate),
    timeLabel: formatTime12h(startTime),
    isoDate: `${year}-${month}-${day}`,
  };
}

/**
 * Returns a short urgency badge label when an event occurs today or tomorrow.
 */
export function getRelativeDayBadge(daysFromToday: number): string | null {
  if (daysFromToday === 0) {
    return EVENT_CARD_COPY.TODAY_BADGE;
  }
  if (daysFromToday === 1) {
    return EVENT_CARD_COPY.TOMORROW_BADGE;
  }
  return null;
}
