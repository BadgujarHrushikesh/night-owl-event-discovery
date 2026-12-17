import { DATA_SOURCE_CONFIG } from "@/modules/config";
import { readLocalEventsJsonPayload } from "@/modules/data/helpers";

/**
 * Options accepted by EventsService when retrieving raw event payloads.
 */
export interface FetchRawEventsOptions {
  delayMs?: number;
}

/**
 * Raw payload envelope returned from EventsService prior to validation and mapping.
 */
export interface RawEventsServiceResult {
  payload: unknown;
  source: "local-json" | "api";
}

/**
 * Service layer responsible solely for data transport (`local JSON` today,
 * extendable to an HTTP API via `fetchService` without touching UI or repositories).
 */
export const eventsService = {
  async fetchRawEvents(
    options: FetchRawEventsOptions = {}
  ): Promise<RawEventsServiceResult> {
    const delayMs = options.delayMs ?? DATA_SOURCE_CONFIG.SIMULATED_API_DELAY_MS;
    const payload = await readLocalEventsJsonPayload(delayMs);
    return {
      payload,
      source: "local-json",
    };
  },
};
