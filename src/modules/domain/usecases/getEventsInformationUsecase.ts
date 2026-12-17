"use server";

import type {
  EventsCollectionResult,
  GetEventsInformationOptions,
} from "@/modules/domain/interfaces";
import {
  mapGetEventsRequest,
  mapGetEventsResponse,
} from "@/modules/domain/mappers";
import { EventRepository } from "@/modules/data/repositories";

/**
 * Domain boundary ("use server") acting as the fence between client UI and server data layers.
 * Flow: request mapper → EventRepository → response mapper → consistent return.
 */
export async function getEventsInformationUsecase(
  options: GetEventsInformationOptions = {}
): Promise<EventsCollectionResult> {
  const requestPayload = mapGetEventsRequest(options);
  const rawPayload = await EventRepository.getEventsInformation(requestPayload);
  return mapGetEventsResponse(rawPayload);
}
