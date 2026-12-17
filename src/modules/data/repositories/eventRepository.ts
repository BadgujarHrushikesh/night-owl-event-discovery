import { getEventsService } from "@/modules/data/services";

/**
 * Pure repository mapping object connecting domain usecases to server-side services.
 */
export const EventRepository = {
  getEventsInformation: getEventsService,
} as const;
