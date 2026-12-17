import { CURRENCY_CONFIG } from "@/common/constants";

const inrFormatter = new Intl.NumberFormat(CURRENCY_CONFIG.LOCALE, {
  maximumFractionDigits: 0,
});

/**
 * Formats an event price in Indian Rupees (`₹`), returning "Free" when price <= 0.
 */
export function formatPriceInr(price: number): string {
  if (!Number.isFinite(price) || price <= 0) {
    return CURRENCY_CONFIG.FREE_LABEL;
  }
  return `${CURRENCY_CONFIG.SYMBOL}${inrFormatter.format(Math.round(price))}`;
}

/**
 * Formats a `Date` for event cards and drawer summaries in clean, locale-consistent style.
 */
export function formatEventDate(date: Date): string {
  return new Intl.DateTimeFormat(CURRENCY_CONFIG.LOCALE, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
}

/**
 * Converts a 24-hour "HH:mm" string (e.g. "20:30") into readable 12-hour format ("8:30 PM").
 */
export function formatTime12h(time24: string): string {
  const parts = time24.split(":");
  if (parts.length !== 2) {
    return time24;
  }

  const hours = Number(parts[0]);
  const minutes = Number(parts[1]);
  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return time24;
  }

  const period = hours >= 12 ? "PM" : "AM";
  const normalizedHour = hours % 12 === 0 ? 12 : hours % 12;
  const paddedMinutes = minutes.toString().padStart(2, "0");
  return `${normalizedHour}:${paddedMinutes} ${period}`;
}
