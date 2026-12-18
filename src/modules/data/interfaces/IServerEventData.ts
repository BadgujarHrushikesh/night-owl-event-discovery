import type { DATA_SOURCE_CONFIG } from "@/modules/config";
import type { EventCategory } from "@/modules/domain/interfaces";

/**
 * Audit metadata that a server payload may include.
 */
export interface EventServerAuditDto {
  source?: string;
  version?: number;
}

/**
 * Raw server DTO for a single event before domain mapping strips internal fields.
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
  audit?: EventServerAuditDto;
}

/**
 * Normalized request payload accepted by `getEventsService`.
 */
export interface GetEventsServiceRequest {
  delayMs: number;
}

/**
 * Server-layer response contract returned by `getEventsService` and forwarded by `EventRepository`.
 */
export interface GetEventsServiceResponse {
  payload: unknown;
  status: number;
  source: typeof DATA_SOURCE_CONFIG.LOCAL_JSON_SOURCE;
}
