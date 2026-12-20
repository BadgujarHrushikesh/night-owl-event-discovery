import { FetchServiceError } from "@/common/services/fetchService";
import { SERVICE_ERROR_CODES, SERVICE_STATUS_ERROR_MAP } from "@/modules/config";

/**
 * Maps HTTP status / FetchServiceError codes into clear, consistent service errors.
 */
export function mapServiceErrorByStatusCode(error: unknown): Error {
  if (error instanceof FetchServiceError) {
    if (error.status !== undefined && SERVICE_STATUS_ERROR_MAP[error.status]) {
      const mapped = SERVICE_STATUS_ERROR_MAP[error.status];
      return new Error(`[${mapped.code} ${error.status}] ${mapped.message}`);
    }
    if (error.code === "TIMEOUT") {
      const timeout = SERVICE_STATUS_ERROR_MAP[408];
      return new Error(`[${timeout.code} 408] ${timeout.message}`);
    }
    if (error.code === "INVALID_JSON") {
      return new Error(
        `[${SERVICE_ERROR_CODES.INVALID_RESPONSE} 502] Events JSON payload is malformed.`
      );
    }
    return new Error(
      `[${SERVICE_ERROR_CODES.NETWORK_ERROR} ${error.status ?? 503}] ${error.message}`
    );
  }

  if (error instanceof SyntaxError) {
    return new Error(
      `[${SERVICE_ERROR_CODES.INVALID_RESPONSE} 502] Events JSON payload is malformed.`
    );
  }

  const nodeError = error as NodeJS.ErrnoException | undefined;
  if (nodeError?.code === "ENOENT") {
    const notFound = SERVICE_STATUS_ERROR_MAP[404];
    return new Error(`[${notFound.code} 404] ${notFound.message}`);
  }

  const serverError = SERVICE_STATUS_ERROR_MAP[500];
  return new Error(
    `[${serverError.code} 500] ${error instanceof Error ? error.message : serverError.message}`
  );
}
