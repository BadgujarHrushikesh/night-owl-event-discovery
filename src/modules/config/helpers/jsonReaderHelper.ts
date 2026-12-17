import { readFile } from "node:fs/promises";
import path from "node:path";
import { fetchService } from "@/common/services/fetchService";
import { DATA_ENDPOINTS, DATA_SOURCE_CONFIG } from "@/modules/config";

export interface LocalEventsReadOptions {
  endpoint?: string;
  headers?: Record<string, string>;
  delayMs?: number;
}

/**
 * Loads the local events JSON payload on the server via `fs/promises` (with simulated
 * latency via `fetchService`), or via `fetchService.get` in browser contexts.
 */
export async function readLocalEventsJsonPayload(
  options: LocalEventsReadOptions = {}
): Promise<unknown> {
  const delayMs = options.delayMs ?? DATA_SOURCE_CONFIG.SIMULATED_API_DELAY_MS;
  const endpoint = options.endpoint ?? DATA_ENDPOINTS.EVENTS;

  if (typeof window !== "undefined") {
    const response = await fetchService.get<unknown>(endpoint, {
      headers: options.headers,
      delayMs,
    });
    return response.data;
  }

  await fetchService.simulateDelay(delayMs);

  // Use static path segments so Next.js Turbopack traces only public/data/events.json.
  const filePath = path.join(process.cwd(), "public", "data", "events.json");
  const rawText = await readFile(filePath, "utf-8");
  return JSON.parse(rawText) as unknown;
}
