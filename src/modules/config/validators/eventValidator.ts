import { CATEGORY_KEYS } from "@/modules/config";
import type { EventServerDto } from "@/modules/data/interfaces";
import type { EventCategory } from "@/modules/domain/interfaces";

/**
 * Individual field validation issue reported by the runtime schema validator.
 */
export interface EventValidationIssue {
  index: number;
  eventId?: string;
  field: string;
  message: string;
}

/**
 * Result of validating an unknown JSON events payload against server DTO rules.
 */
export interface EventValidationResult {
  valid: boolean;
  events: ReadonlyArray<EventServerDto>;
  issues: ReadonlyArray<EventValidationIssue>;
}

const VALID_CATEGORIES = new Set<string>(Object.values(CATEGORY_KEYS));
const TIME_24H_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function extractRecords(payload: unknown): ReadonlyArray<unknown> | null {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (
    typeof payload === "object" &&
    payload !== null &&
    "data" in payload &&
    Array.isArray((payload as { data: unknown }).data)
  ) {
    return (payload as { data: ReadonlyArray<unknown> }).data;
  }
  return null;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateRequiredString(
  record: Record<string, unknown>,
  field: string,
  index: number,
  eventId: string | undefined,
  issues: EventValidationIssue[]
): string | null {
  const value = record[field];
  if (!isNonEmptyString(value)) {
    issues.push({
      index,
      eventId,
      field,
      message: `Expected non-empty string for "${field}".`,
    });
    return null;
  }
  return value.trim();
}

/**
 * Validates an unknown payload against the Night Owl event schema.
 * Accepts either a bare array or a `{ data: [...] }` envelope and collects all field issues.
 */
export function validateEventsPayload(payload: unknown): EventValidationResult {
  const records = extractRecords(payload);
  if (!records) {
    return {
      valid: false,
      events: [],
      issues: [
        {
          index: -1,
          field: "root",
          message: "Expected an array of events or an object containing a data array.",
        },
      ],
    };
  }

  const issues: EventValidationIssue[] = [];
  const validEvents: EventServerDto[] = [];
  const seenIds = new Set<string>();

  records.forEach((entry, index) => {
    if (!isRecord(entry)) {
      issues.push({
        index,
        field: "item",
        message: "Expected event entry to be an object.",
      });
      return;
    }

    const rawId = entry.id;
    const eventId = isNonEmptyString(rawId) ? rawId.trim() : undefined;
    const issueCountBefore = issues.length;

    const id = validateRequiredString(entry, "id", index, eventId, issues);
    if (id && seenIds.has(id)) {
      issues.push({
        index,
        eventId: id,
        field: "id",
        message: `Duplicate event id "${id}".`,
      });
    } else if (id) {
      seenIds.add(id);
    }

    const title = validateRequiredString(entry, "title", index, eventId, issues);
    const venue = validateRequiredString(entry, "venue", index, eventId, issues);
    const city = validateRequiredString(entry, "city", index, eventId, issues);
    const image = validateRequiredString(entry, "image", index, eventId, issues);
    const imageAlt = validateRequiredString(entry, "imageAlt", index, eventId, issues);
    const description = validateRequiredString(
      entry,
      "description",
      index,
      eventId,
      issues
    );

    const category = entry.category;
    if (typeof category !== "string" || !VALID_CATEGORIES.has(category)) {
      issues.push({
        index,
        eventId,
        field: "category",
        message: `Category must be one of: ${Array.from(VALID_CATEGORIES).join(", ")}.`,
      });
    }

    const daysFromToday = entry.daysFromToday;
    if (typeof daysFromToday !== "number" || !Number.isInteger(daysFromToday)) {
      issues.push({
        index,
        eventId,
        field: "daysFromToday",
        message: "daysFromToday must be an integer.",
      });
    }

    const startTime = entry.startTime;
    if (typeof startTime !== "string" || !TIME_24H_PATTERN.test(startTime.trim())) {
      issues.push({
        index,
        eventId,
        field: "startTime",
        message: 'startTime must follow 24-hour "HH:mm" format.',
      });
    }

    const price = entry.price;
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      issues.push({
        index,
        eventId,
        field: "price",
        message: "price must be a non-negative finite number.",
      });
    }

    const rawTags = entry.tags;
    const validTags =
      Array.isArray(rawTags) &&
      rawTags.length > 0 &&
      rawTags.every((tag) => isNonEmptyString(tag));
    if (!validTags) {
      issues.push({
        index,
        eventId,
        field: "tags",
        message: "tags must be a non-empty array of strings.",
      });
    }

    if (issues.length === issueCountBefore && id && title && venue && city && image && imageAlt && description) {
      validEvents.push({
        id,
        title,
        category: category as EventCategory,
        daysFromToday: daysFromToday as number,
        startTime: (startTime as string).trim(),
        venue,
        city,
        price: price as number,
        tags: (rawTags as ReadonlyArray<string>).map((tag) => tag.trim()),
        image,
        imageAlt,
        description,
      });
    }
  });

  return {
    valid: issues.length === 0,
    events: validEvents,
    issues,
  };
}
