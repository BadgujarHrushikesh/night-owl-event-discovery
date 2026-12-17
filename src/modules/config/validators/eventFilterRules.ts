import { DATE_FILTER_KEYS } from "@/modules/config";
import type {
  DateFilterValue,
  EventClientModel,
  EventFilterState,
} from "@/modules/domain/interfaces";

/**
 * Normalizes a Date to local midnight so calendar-day comparisons stay accurate
 * across DST transitions, weekend rollovers, and month-end boundaries.
 */
export function toLocalMidnight(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Resolves an event's relative `daysFromToday` offset into a local calendar Date.
 */
export function resolveEventLocalDate(
  daysFromToday: number,
  referenceDate: Date = new Date()
): Date {
  const base = toLocalMidnight(referenceDate);
  base.setDate(base.getDate() + daysFromToday);
  return base;
}

export function isSameLocalDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

/**
 * Determines whether `eventDate` falls on the current or upcoming weekend in local time:
 * - Mon–Fri: upcoming Saturday & Sunday
 * - Saturday: today (Saturday) & tomorrow (Sunday)
 * - Sunday: today (Sunday)
 */
export function isThisWeekendLocal(
  eventDate: Date,
  referenceDate: Date = new Date()
): boolean {
  const today = toLocalMidnight(referenceDate);
  const target = toLocalMidnight(eventDate);
  if (target.getTime() < today.getTime()) {
    return false;
  }

  const dayOfWeek = today.getDay(); // 0 = Sun ... 6 = Sat
  if (dayOfWeek === 0) {
    return isSameLocalDay(target, today);
  }
  if (dayOfWeek === 6) {
    const sunday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    return isSameLocalDay(target, today) || isSameLocalDay(target, sunday);
  }

  const daysUntilSaturday = 6 - dayOfWeek;
  const saturday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + daysUntilSaturday
  );
  const sunday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + daysUntilSaturday + 1
  );
  return isSameLocalDay(target, saturday) || isSameLocalDay(target, sunday);
}

/**
 * Matches upcoming dates within the same local calendar month & year as `referenceDate`.
 */
export function isThisMonthLocal(
  eventDate: Date,
  referenceDate: Date = new Date()
): boolean {
  const today = toLocalMidnight(referenceDate);
  const target = toLocalMidnight(eventDate);
  return (
    target.getTime() >= today.getTime() &&
    target.getFullYear() === today.getFullYear() &&
    target.getMonth() === today.getMonth()
  );
}

const DATE_MATCHERS: Record<
  DateFilterValue,
  (eventDate: Date, referenceDate: Date) => boolean
> = {
  [DATE_FILTER_KEYS.ANY]: () => true,
  [DATE_FILTER_KEYS.TODAY]: (eventDate, referenceDate) =>
    isSameLocalDay(eventDate, toLocalMidnight(referenceDate)),
  [DATE_FILTER_KEYS.THIS_WEEKEND]: isThisWeekendLocal,
  [DATE_FILTER_KEYS.THIS_MONTH]: isThisMonthLocal,
};

export function matchesDateFilter(
  daysFromToday: number,
  dateRange: DateFilterValue,
  referenceDate: Date = new Date()
): boolean {
  const eventDate = resolveEventLocalDate(daysFromToday, referenceDate);
  const matcher = DATE_MATCHERS[dateRange];
  return matcher(eventDate, referenceDate);
}

function matchesSearchQuery(event: EventClientModel, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return true;
  }

  const searchableValues = [
    event.title,
    event.venue,
    event.city,
    event.category,
    event.description,
    ...event.tags,
  ];

  return searchableValues.some((field) => field.toLowerCase().includes(query));
}

/**
 * Applies all filters with strict AND semantics and sorts upcoming events chronologically
 * (by `daysFromToday`, then 24h `startTime`, then title).
 */
export function filterAndSortEvents(
  events: ReadonlyArray<EventClientModel>,
  filters: EventFilterState,
  referenceDate: Date = new Date()
): ReadonlyArray<EventClientModel> {
  return events
    .filter((event) => {
      if (!matchesSearchQuery(event, filters.search)) {
        return false;
      }
      if (filters.category !== "all" && event.category !== filters.category) {
        return false;
      }
      if (!matchesDateFilter(event.daysFromToday, filters.dateRange, referenceDate)) {
        return false;
      }
      if (filters.freeOnly) {
        return event.price === 0;
      }
      return event.price <= filters.maxPrice;
    })
    .sort((a, b) => {
      if (a.daysFromToday !== b.daysFromToday) {
        return a.daysFromToday - b.daysFromToday;
      }
      const timeComparison = a.startTime.localeCompare(b.startTime);
      if (timeComparison !== 0) {
        return timeComparison;
      }
      return a.title.localeCompare(b.title);
    });
}
