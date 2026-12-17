import { describe, expect, it } from "vitest";
import { CATEGORY_KEYS, DATE_FILTER_KEYS } from "@/modules/config";
import type { EventClientModel, EventFilterState } from "@/modules/domain/interfaces";
import {
  filterAndSortEvents,
  isThisMonthLocal,
  isThisWeekendLocal,
  matchesDateFilter,
  resolveEventLocalDate,
} from "@/modules/domain/validators";

const SAMPLE_EVENTS: ReadonlyArray<EventClientModel> = [
  {
    id: "e-today-paid",
    title: "Bandra Brass Session",
    category: CATEGORY_KEYS.MUSIC,
    daysFromToday: 0,
    startTime: "21:00",
    venue: "Bandra Base",
    city: "Mumbai",
    price: 799,
    tags: ["jazz", "rooftop"],
    image: "/images/events/evt-01.jpg",
    imageAlt: "Brass quartet on rooftop",
    description: "Late night brass session",
  },
  {
    id: "e-today-early-free",
    title: "Mohammed Ali Road Walk",
    category: CATEGORY_KEYS.FOOD,
    daysFromToday: 0,
    startTime: "19:30",
    venue: "Minara Masjid",
    city: "Mumbai",
    price: 0,
    tags: ["street-food", "free"],
    image: "/images/events/evt-02.jpg",
    imageAlt: "Lantern food street",
    description: "Free heritage food walk",
  },
  {
    id: "e-plus-1",
    title: "Kala Ghoda Print Walk",
    category: CATEGORY_KEYS.ART,
    daysFromToday: 1,
    startTime: "20:00",
    venue: "Jehangir Courtyard",
    city: "Mumbai",
    price: 0,
    tags: ["printmaking", "exhibition"],
    image: "/images/events/evt-04.jpg",
    imageAlt: "Art courtyard",
    description: "Open-air printmaking showcase",
  },
  {
    id: "e-plus-3",
    title: "Lower Parel Synth Night",
    category: CATEGORY_KEYS.MUSIC,
    daysFromToday: 3,
    startTime: "22:00",
    venue: "antiSOCIAL",
    city: "Mumbai",
    price: 1200,
    tags: ["electronic", "modular"],
    image: "/images/events/evt-06.jpg",
    imageAlt: "Modular synths",
    description: "Hardware modular sets",
  },
  {
    id: "e-plus-4",
    title: "Versova Indie Shorts",
    category: CATEGORY_KEYS.FILM,
    daysFromToday: 4,
    startTime: "20:30",
    venue: "Versova Beach",
    city: "Mumbai",
    price: 350,
    tags: ["cinema", "open-air"],
    image: "/images/events/evt-05.jpg",
    imageAlt: "Beach cinema",
    description: "Short films under palms",
  },
  {
    id: "e-next-month",
    title: "Juhu Sufi Rooftop",
    category: CATEGORY_KEYS.MUSIC,
    daysFromToday: 20,
    startTime: "21:00",
    venue: "Juhu Conservatory",
    city: "Mumbai",
    price: 2400,
    tags: ["sufi", "rooftop"],
    image: "/images/events/evt-15.svg",
    imageAlt: "Rooftop conservatory",
    description: "Tabla electronica",
  },
];

const DEFAULT_FILTERS: EventFilterState = {
  search: "",
  category: "all",
  dateRange: DATE_FILTER_KEYS.ANY,
  maxPrice: 3000,
  freeOnly: false,
};

describe("event-filter.rules (fixed-clock)", () => {
  it("matches today only for daysFromToday === 0", () => {
    const wednesday = new Date(2026, 11, 16, 21, 0, 0); // Wed Dec 16, 2026
    expect(matchesDateFilter(0, DATE_FILTER_KEYS.TODAY, wednesday)).toBe(true);
    expect(matchesDateFilter(1, DATE_FILTER_KEYS.TODAY, wednesday)).toBe(false);
  });

  it("resolves this weekend from a Wednesday (upcoming Saturday and Sunday)", () => {
    const wednesday = new Date(2026, 11, 16, 18, 0, 0); // Wed Dec 16 -> Sat Dec 19 (+3), Sun Dec 20 (+4)
    expect(matchesDateFilter(0, DATE_FILTER_KEYS.THIS_WEEKEND, wednesday)).toBe(false);
    expect(matchesDateFilter(2, DATE_FILTER_KEYS.THIS_WEEKEND, wednesday)).toBe(false);
    expect(matchesDateFilter(3, DATE_FILTER_KEYS.THIS_WEEKEND, wednesday)).toBe(true);
    expect(matchesDateFilter(4, DATE_FILTER_KEYS.THIS_WEEKEND, wednesday)).toBe(true);
    expect(matchesDateFilter(5, DATE_FILTER_KEYS.THIS_WEEKEND, wednesday)).toBe(false);
  });

  it("resolves this weekend on Saturday (today + tomorrow) and Sunday (today only)", () => {
    const saturday = new Date(2026, 11, 19, 14, 0, 0);
    expect(matchesDateFilter(0, DATE_FILTER_KEYS.THIS_WEEKEND, saturday)).toBe(true);
    expect(matchesDateFilter(1, DATE_FILTER_KEYS.THIS_WEEKEND, saturday)).toBe(true);
    expect(matchesDateFilter(2, DATE_FILTER_KEYS.THIS_WEEKEND, saturday)).toBe(false);

    const sunday = new Date(2026, 11, 20, 14, 0, 0);
    expect(matchesDateFilter(0, DATE_FILTER_KEYS.THIS_WEEKEND, sunday)).toBe(true);
    expect(matchesDateFilter(1, DATE_FILTER_KEYS.THIS_WEEKEND, sunday)).toBe(false);
  });

  it("handles month-end boundaries cleanly for this-weekend and this-month", () => {
    // Friday Jan 30, 2026 -> Saturday Jan 31 (+1), Sunday Feb 1 (+2)
    const fridayJan30 = new Date(2026, 0, 30, 20, 0, 0);
    const satJan31 = resolveEventLocalDate(1, fridayJan30);
    const sunFeb1 = resolveEventLocalDate(2, fridayJan30);

    expect(isThisWeekendLocal(satJan31, fridayJan30)).toBe(true);
    expect(isThisWeekendLocal(sunFeb1, fridayJan30)).toBe(true);

    // Month-end: Dec 31, 2026 -> Dec 31 is in month, Jan 1 (+1) is NOT in this month
    const dec31 = new Date(2026, 11, 31, 23, 30, 0);
    expect(isThisMonthLocal(resolveEventLocalDate(0, dec31), dec31)).toBe(true);
    expect(isThisMonthLocal(resolveEventLocalDate(1, dec31), dec31)).toBe(false);
  });

  it("combines search, category, dateRange, maxPrice, and freeOnly with AND and sorts chronologically", () => {
    const wednesday = new Date(2026, 11, 16, 18, 0, 0);

    // Chronological sort puts 19:30 before 21:00 on day 0
    const allSorted = filterAndSortEvents(SAMPLE_EVENTS, DEFAULT_FILTERS, wednesday);
    expect(allSorted.map((e) => e.id)).toEqual([
      "e-today-early-free",
      "e-today-paid",
      "e-plus-1",
      "e-plus-3",
      "e-plus-4",
      "e-next-month",
    ]);

    // AND combination: music + this-month + maxPrice 1000 excludes 1200 and next-month (Jan)
    const musicUnder1000 = filterAndSortEvents(
      SAMPLE_EVENTS,
      {
        ...DEFAULT_FILTERS,
        category: CATEGORY_KEYS.MUSIC,
        dateRange: DATE_FILTER_KEYS.THIS_MONTH,
        maxPrice: 1000,
      },
      wednesday
    );
    expect(musicUnder1000.map((e) => e.id)).toEqual(["e-today-paid"]);

    // freeOnly strictly requires price === 0 regardless of maxPrice
    const freeOnly = filterAndSortEvents(
      SAMPLE_EVENTS,
      {
        ...DEFAULT_FILTERS,
        freeOnly: true,
        maxPrice: 3000,
      },
      wednesday
    );
    expect(freeOnly.map((e) => e.id)).toEqual(["e-today-early-free", "e-plus-1"]);

    // Search + category AND check
    const bandraMusic = filterAndSortEvents(
      SAMPLE_EVENTS,
      {
        ...DEFAULT_FILTERS,
        search: "rooftop",
        category: CATEGORY_KEYS.MUSIC,
      },
      wednesday
    );
    expect(bandraMusic.map((e) => e.id)).toEqual(["e-today-paid", "e-next-month"]);
  });
});
