import type { EventsCollectionResult } from "@/modules/domain/interfaces";
import { mapEventDtosToClientList } from "@/modules/domain/mappers";
import { validateEventsPayload } from "@/modules/domain/validators";
import {
  eventsService,
  type FetchRawEventsOptions,
} from "@/modules/data/services";

/**
 * Repository layer coordinating service transport, runtime schema validation,
 * and Server-DTO-to-Client mapping so UI components receive clean, verified models.
 */
export const eventsRepository = {
  async getEvents(
    options: FetchRawEventsOptions = {}
  ): Promise<EventsCollectionResult> {
    const { payload, source } = await eventsService.fetchRawEvents(options);
    const validation = validateEventsPayload(payload);

    if (!validation.valid) {
      const summary = validation.issues
        .slice(0, 3)
        .map((issue) => `${issue.field}: ${issue.message}`)
        .join("; ");
      throw new Error(`Invalid events payload: ${summary}`);
    }

    const mappedEvents = mapEventDtosToClientList(validation.events);
    return {
      events: mappedEvents,
      totalCount: mappedEvents.length,
      source,
      fetchedAtIso: new Date().toISOString(),
    };
  },
};
