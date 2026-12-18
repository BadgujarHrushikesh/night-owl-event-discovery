"use server";

import { EventRepository } from "@/modules/data/repositories";
import type {
  EventsCollectionResult,
  GetEventsInformationOptions,
} from "@/modules/domain/interfaces";
import {
  mapGetEventsRequest,
  mapGetEventsResponse,
} from "@/modules/domain/mappers";

/**
 * Domain boundary ("use server") acting as the fence between client UI and server data layers.
 * Flow: request mapper → EventRepository → response mapper → mapped client result.
 */
export async function getEventsInformationUsecase(
  options: GetEventsInformationOptions = {}
): Promise<EventsCollectionResult> {
  const requestPayload = mapGetEventsRequest(options);
  const serviceResponse = await EventRepository.getEventsInformation(requestPayload);
  return mapGetEventsResponse(serviceResponse);
}
