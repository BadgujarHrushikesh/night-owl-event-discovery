import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORY_KEYS } from "@/modules/config";
import type { EventServerDto } from "@/modules/domain/interfaces";
import { mapEventDtoToClient } from "@/modules/domain/mappers";
import { validateEventsPayload } from "@/modules/domain/validators";

describe("event.validator & event.mapper", () => {
  it("validates public/data/events.json cleanly with >= 16 events", () => {
    const jsonPath = path.join(process.cwd(), "public", "data", "events.json");
    const raw: unknown = JSON.parse(readFileSync(jsonPath, "utf-8"));
    const result = validateEventsPayload(raw);

    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
    expect(result.events.length).toBeGreaterThanOrEqual(16);
  });

  it("rejects duplicate IDs and invalid categories", () => {
    const badPayload = [
      {
        id: "dup-1",
        title: "Event A",
        category: CATEGORY_KEYS.MUSIC,
        daysFromToday: 0,
        startTime: "20:00",
        venue: "Venue A",
        city: "Mumbai",
        price: 100,
        tags: ["jazz"],
        image: "/images/events/evt-01.jpg",
        imageAlt: "Alt A",
        description: "Desc A",
      },
      {
        id: "dup-1",
        title: "Event B",
        category: "invalid-category",
        daysFromToday: 1,
        startTime: "25:99",
        venue: "Venue B",
        city: "Mumbai",
        price: -50,
        tags: [],
        image: "/images/events/evt-02.jpg",
        imageAlt: "Alt B",
        description: "Desc B",
      },
    ];

    const result = validateEventsPayload(badPayload);
    expect(result.valid).toBe(false);
    expect(result.issues.length).toBeGreaterThanOrEqual(4);
  });

  it("maps Server DTO to Client model and strips backend-only metadata", () => {
    const dto: EventServerDto = {
      id: " evt-99 ",
      title: " Midnight Jazz ",
      category: CATEGORY_KEYS.MUSIC,
      daysFromToday: 2,
      startTime: "21:30",
      venue: "Bandra Terrace ",
      city: "Mumbai",
      price: 799.4,
      tags: [" jazz ", ""],
      image: "/images/events/evt-01.jpg",
      imageAlt: "Jazz stage",
      description: "Live brass set",
      internalCode: "SECRET-INTERNAL-01",
      organizerEmail: "ops@example.com",
      capacity: 150,
      audit: { version: 2, source: "admin" },
    };

    const mapped = mapEventDtoToClient(dto);
    expect(mapped).toEqual({
      id: "evt-99",
      title: "Midnight Jazz",
      category: CATEGORY_KEYS.MUSIC,
      daysFromToday: 2,
      startTime: "21:30",
      venue: "Bandra Terrace",
      city: "Mumbai",
      price: 799,
      tags: ["jazz"],
      image: "/images/events/evt-01.jpg",
      imageAlt: "Jazz stage",
      description: "Live brass set",
    });
    expect("internalCode" in mapped).toBe(false);
    expect("organizerEmail" in mapped).toBe(false);
    expect("audit" in mapped).toBe(false);
  });
});
