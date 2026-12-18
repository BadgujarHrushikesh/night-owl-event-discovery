import { DATA_SOURCE_CONFIG } from "@/modules/config";
import { validateEventsPayload } from "@/modules/config/validators";
import type {
  EventServerDto,
  GetEventsServiceRequest,
  GetEventsServiceResponse,
} from "@/modules/data/interfaces";
import type {
  EventClientModel,
  EventsCollectionResult,
  GetEventsInformationOptions,
} from "@/modules/domain/interfaces";

/**
 * Maps incoming usecase options into the normalized server request shape.
 */
export function mapGetEventsRequest(
  options: GetEventsInformationOptions = {}
): GetEventsServiceRequest {
  return {
    delayMs: options.delayMs ?? DATA_SOURCE_CONFIG.SIMULATED_API_DELAY_MS,
  };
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
 * Validates the server response payload and maps Server DTOs into the client
 * `EventsCollectionResult` returned by `getEventsInformationUsecase`.
 */
export function mapGetEventsResponse(
  serviceResponse: GetEventsServiceResponse
): EventsCollectionResult {
  const validation = validateEventsPayload(serviceResponse.payload);

  if (!validation.valid) {
    const summary = validation.issues
      .slice(0, 3)
      .map((issue) => `${issue.field}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid events payload: ${summary}`);
  }

  const events = validation.events.map(mapEventDtoToClient);
  return {
    events,
    totalCount: events.length,
    source: serviceResponse.source,
    fetchedAtIso: new Date().toISOString(),
  };
}
