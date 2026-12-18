import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EVENT_CARD_COPY } from "@/app/dashboard/constants";
import { formatPriceInr, formatTime12h } from "@/common/helpers";
import { FetchServiceError } from "@/common/services/fetchService";
import { DATE_FILTER_KEYS } from "@/modules/config";
import { mapServiceErrorByStatusCode } from "@/modules/data/services";
import { getEventsInformationUsecase } from "@/modules/domain/usecases";
import { filterAndSortEvents } from "@/modules/config/validators";

describe("edge cases & end-to-end usecase (task-12)", () => {
  it("loads and maps >= 16 Mumbai events via getEventsInformationUsecase including free, today, next-month, and long-title", async () => {
    const result = await getEventsInformationUsecase({ delayMs: 0 });

    expect(result.events.length).toBeGreaterThanOrEqual(16);
    expect(result.fetchedAtIso.length).toBeGreaterThan(0);
    expect(result.events.some((e) => e.price === 0)).toBe(true);
    expect(result.events.some((e) => e.daysFromToday === 0)).toBe(true);
    expect(result.events.some((e) => e.daysFromToday >= 30)).toBe(true);
    expect(result.events.some((e) => e.title.length >= 90)).toBe(true);

    // Ensure fallback broken-image asset exists on disk
    const fallbackPath = path.join(
      process.cwd(),
      "public",
      EVENT_CARD_COPY.FALLBACK_IMAGE.replace(/^\//, "")
    );
    expect(existsSync(fallbackPath)).toBe(true);
  });

  it("maps service errors cleanly by status and error code", () => {
    const err404 = mapServiceErrorByStatusCode(
      new FetchServiceError("Not found", {
        code: "HTTP",
        status: 404,
        url: "/data/events.json",
      })
    );
    expect(err404.message).toContain("[NOT_FOUND 404]");

    const errTimeout = mapServiceErrorByStatusCode(
      new FetchServiceError("Timeout", {
        code: "TIMEOUT",
        url: "/data/events.json",
      })
    );
    expect(errTimeout.message).toContain("[TIMEOUT 408]");

    const errMalformed = mapServiceErrorByStatusCode(new SyntaxError("Bad JSON"));
    expect(errMalformed.message).toContain("[INVALID_RESPONSE 502]");
  });

  it("handles zero, one, and many filtered results cleanly", async () => {
    const { events } = await getEventsInformationUsecase({ delayMs: 0 });
    const fixedDate = new Date(2026, 11, 16, 20, 0, 0);

    const zeroResults = filterAndSortEvents(
      events,
      {
        search: "nonexistent-keyword-xyz-999",
        category: "all",
        dateRange: DATE_FILTER_KEYS.ANY,
        maxPrice: 3000,
        freeOnly: false,
      },
      fixedDate
    );
    expect(zeroResults).toHaveLength(0);

    const oneResult = filterAndSortEvents(
      events,
      {
        search: "Ballard Estate",
        category: "art",
        dateRange: DATE_FILTER_KEYS.ANY,
        maxPrice: 3000,
        freeOnly: false,
      },
      fixedDate
    );
    expect(oneResult).toHaveLength(1);
    expect(oneResult[0]?.id).toBe("evt-09");

    const manyResults = filterAndSortEvents(
      events,
      {
        search: "",
        category: "all",
        dateRange: DATE_FILTER_KEYS.ANY,
        maxPrice: 3000,
        freeOnly: false,
      },
      fixedDate
    );
    expect(manyResults.length).toBeGreaterThanOrEqual(16);
  });

  it("formats INR prices and 12-hour times across boundary values", () => {
    expect(formatPriceInr(0)).toBe("Free");
    expect(formatPriceInr(-100)).toBe("Free");
    expect(formatPriceInr(Number.NaN)).toBe("Free");
    expect(formatPriceInr(799)).toBe("₹799");
    expect(formatPriceInr(2400)).toBe("₹2,400");

    expect(formatTime12h("00:00")).toBe("12:00 AM");
    expect(formatTime12h("12:00")).toBe("12:00 PM");
    expect(formatTime12h("20:30")).toBe("8:30 PM");
    expect(formatTime12h("23:45")).toBe("11:45 PM");
  });
});
