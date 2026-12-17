import { CATEGORY_KEYS, DATE_FILTER_KEYS } from "@/modules/config";

/**
 * Supported Night Owl event category union derived from module config keys.
 */
export type EventCategory = (typeof CATEGORY_KEYS)[keyof typeof CATEGORY_KEYS];

/**
 * Supported date range filter options.
 */
export type DateFilterValue =
  (typeof DATE_FILTER_KEYS)[keyof typeof DATE_FILTER_KEYS];

/**
 * Category selector state including the "all" option.
 */
export type CategoryFilterValue = "all" | EventCategory;

/**
 * Audit metadata that an external backend API may include in future responses.
 */
export interface EventServerAuditDto {
  createdAt?: string;
  updatedAt?: string;
  source?: string;
  version?: number;
}

/**
 * Server response DTO for a single event.
 * Includes optional backend-only fields for future API compatibility; mappers strip
 * internal fields before passing data to client UI components.
 */
export interface EventServerDto {
  id: string;
  title: string;
  category: EventCategory;
  daysFromToday: number;
  startTime: string;
  venue: string;
  city: string;
  price: number;
  tags: ReadonlyArray<string>;
  image: string;
  imageAlt: string;
  description: string;
  internalCode?: string;
  organizerEmail?: string;
  capacity?: number;
  isPublished?: boolean;
  audit?: EventServerAuditDto;
}

/**
 * Future-compatible REST envelope shape alongside bare array JSON payloads.
 */
export interface EventsServerEnvelopeDto {
  data: ReadonlyArray<EventServerDto>;
  meta?: {
    total?: number;
    city?: string;
    generatedAt?: string;
    requestId?: string;
  };
}

/**
 * Lean, JSON-serializable event model exposed to UI components.
 * Dates remain relative (`daysFromToday`) so client filters evaluate against local browser time.
 */
export interface EventClientModel {
  id: string;
  title: string;
  category: EventCategory;
  daysFromToday: number;
  startTime: string;
  venue: string;
  city: string;
  price: number;
  tags: ReadonlyArray<string>;
  image: string;
  imageAlt: string;
  description: string;
}

/**
 * Complete dashboard filter bar state combined with AND logic.
 */
export interface EventFilterState {
  search: string;
  category: CategoryFilterValue;
  dateRange: DateFilterValue;
  maxPrice: number;
  freeOnly: boolean;
}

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
 * Result of validating an unknown JSON/API events payload.
 */
export interface EventValidationResult {
  valid: boolean;
  events: ReadonlyArray<EventServerDto>;
  issues: ReadonlyArray<EventValidationIssue>;
}

/**
 * Input options accepted by `getEventsInformationUsecase`.
 */
export interface GetEventsInformationOptions {
  delayMs?: number;
}

/**
 * Normalized request payload passed from the usecase into `EventRepository` / `getEventsService`.
 */
export interface GetEventsServiceRequest {
  delayMs: number;
}

/**
 * Repository return contract consumed by Server Action usecases and page loaders.
 */
export interface EventsCollectionResult {
  events: ReadonlyArray<EventClientModel>;
  totalCount: number;
  source: "local-json";
  fetchedAtIso: string;
}
