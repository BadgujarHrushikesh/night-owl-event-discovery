import type {
  EventClientModel,
  EventServerDto,
} from "@/modules/domain/interfaces";

/**
 * Extracts raw event records from either a bare JSON array (`public/data/events.json`)
 * or an enveloped REST payload (`{ data: [...] }`) for seamless future API migration.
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
