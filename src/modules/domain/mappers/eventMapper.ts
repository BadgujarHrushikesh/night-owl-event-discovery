import { DATA_SOURCE_CONFIG } from "@/modules/config";
import type {
  EventClientModel,
  EventsCollectionResult,
  EventServerDto,
  GetEventsInformationOptions,
  GetEventsServiceRequest,
} from "@/modules/domain/interfaces";
import { validateEventsPayload } from "@/modules/config/validators";

/**
 * Maps incoming usecase options into the normalized service request shape.
 */
export function mapGetEventsRequest(
  options: GetEventsInformationOptions = {}
): GetEventsServiceRequest {
  return {
    delayMs: options.delayMs ?? DATA_SOURCE_CONFIG.SIMULATED_API_DELAY_MS,
  };
}

/**
 * Extracts raw event records from either a bare JSON array (`public/data/events.json`)
 * or an enveloped payload (`{ data: [...] }`).
 */
export function extractEventRecordsFromPayload(
  payload: unknown
): ReadonlyArray<unknown> | null {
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

/**
 * Maps a validated server event DTO to the lean client UI model, intentionally
 * stripping backend-only metadata (`internalCode`, `organizerEmail`, `audit`, etc.).
 */
export function mapEventDtoToClient(dto: EventServerDto): EventClientModel {
  return {
    id: dto.id.trim(),
    title: dto.title.trim(),
    category: dto.category,
    daysFromToday: dto.daysFromToday,
    startTime: dto.startTime.trim(),
    venue: dto.venue.trim(),
    city: dto.city.trim(),
    price: Math.max(0, Math.round(dto.price)),
    tags: dto.tags.map((tag) => tag.trim()).filter(Boolean),
    image: dto.image.trim(),
    imageAlt: dto.imageAlt.trim(),
    description: dto.description.trim(),
  };
}

/**
 * Maps an array of validated server DTOs into client-ready models.
 */
export function mapEventDtosToClientList(
  dtos: ReadonlyArray<EventServerDto>
): ReadonlyArray<EventClientModel> {
  return dtos.map(mapEventDtoToClient);
}

/**
 * Validates the raw service JSON payload and maps Server DTOs into the consistent
 * client `EventsCollectionResult` returned by `getEventsInformationUsecase`.
 */
export function mapGetEventsResponse(
  rawPayload: unknown
): EventsCollectionResult {
  const validation = validateEventsPayload(rawPayload);

  if (!validation.valid) {
    const summary = validation.issues
      .slice(0, 3)
      .map((issue) => `${issue.field}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid events payload: ${summary}`);
  }

  const events = mapEventDtosToClientList(validation.events);
  return {
    events,
    totalCount: events.length,
    source: DATA_SOURCE_CONFIG.LOCAL_JSON_SOURCE,
    fetchedAtIso: new Date().toISOString(),
  };
}
