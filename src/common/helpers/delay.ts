import { HTTP_CONFIG } from "@/common/constants";

/**
 * Resolves after `ms` milliseconds, or rejects immediately if `signal` aborts.
 * Uses ES2017-compatible AbortSignal listeners instead of AbortSignal.any.
 */
export function wait(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) {
    return signal?.aborted
      ? Promise.reject(new DOMException(HTTP_CONFIG.ERROR_ABORTED, "AbortError"))
      : Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException(HTTP_CONFIG.ERROR_ABORTED, "AbortError"));
      return;
    }

    const onAbort = (): void => {
      clearTimeout(timerId);
      reject(new DOMException(HTTP_CONFIG.ERROR_ABORTED, "AbortError"));
    };

    const timerId = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
