import { readFile } from "node:fs/promises";
import path from "node:path";
import { fetchService } from "@/common/services/fetch.service";
import { DATA_SOURCE_CONFIG } from "@/modules/config";

/**
 * Reads the local events JSON file on the server via `fs/promises`, or fetches
 * `/data/events.json` via `fetchService` if invoked in a browser environment.
 */
export async function readLocalEventsJsonPayload(
  delayMs: number = DATA_SOURCE_CONFIG.SIMULATED_API_DELAY_MS
): Promise<unknown> {
  if (typeof window !== "undefined") {
    const response = await fetchService.get<unknown>(
      DATA_SOURCE_CONFIG.EVENTS_PUBLIC_URL,
      { delayMs }
    );
    return response.data;
  }

  await fetchService.simulateDelay(delayMs);

  // Use static path segments so Next.js Turbopack traces only public/data/events.json.
  const filePath = path.join(process.cwd(), "public", "data", "events.json");
  const rawText = await readFile(filePath, "utf-8");
  return JSON.parse(rawText) as unknown;
}
