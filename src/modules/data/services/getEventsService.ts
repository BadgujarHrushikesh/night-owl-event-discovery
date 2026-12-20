import {
  DATA_ENDPOINTS,
  DATA_HEADERS,
  DATA_SOURCE_CONFIG,
} from "@/modules/config";
import { readLocalEventsJsonPayload } from "@/modules/config/helpers";
import type {
  GetEventsServiceRequest,
  GetEventsServiceResponse,
} from "@/modules/data/interfaces";
import { mapServiceErrorByStatusCode } from "@/modules/data/mappers";

/**
 * Server-side data service: prepares endpoint and headers, loads local JSON
 * (`public/data/events.json`), and delegates failures to `mapServiceErrorByStatusCode`.
 */
export async function getEventsService(
  request: GetEventsServiceRequest = {
    delayMs: DATA_SOURCE_CONFIG.SIMULATED_API_DELAY_MS,
  }
): Promise<GetEventsServiceResponse> {
  const endpoint = DATA_ENDPOINTS.EVENTS;
  const headers: Record<string, string> = {
    [DATA_HEADERS.ACCEPT]: DATA_HEADERS.APPLICATION_JSON,
    [DATA_HEADERS.CLIENT_SOURCE_HEADER]: DATA_HEADERS.CLIENT_SOURCE_VALUE,
  };

  try {
    const payload = await readLocalEventsJsonPayload({
      endpoint,
      headers,
      delayMs: request.delayMs,
    });
    return {
      payload,
    };
  } catch (error) {
    throw mapServiceErrorByStatusCode(error);
  }
}
