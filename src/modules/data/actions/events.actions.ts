"use server";

import type { EventsCollectionResult } from "@/modules/domain/interfaces";
import { eventsRepository } from "@/modules/data/repositories";

/**
 * Input options for the `getEventsAction` Server Action.
 */
export interface GetEventsActionOptions {
  delayMs?: number;
}

/**
 * Server Action entry point consumed by App Router pages and client refresh flows.
 * Enforces the `Server Action -> Repository -> Service` boundary.
 */
export async function getEventsAction(
  options: GetEventsActionOptions = {}
): Promise<EventsCollectionResult> {
  return eventsRepository.getEvents(options);
}
