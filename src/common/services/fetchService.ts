import { HTTP_CONFIG } from "@/common/constants";
import { wait } from "@/common/helpers/delay";

/**
 * Supported HTTP methods for the extendable FetchService utility.
 */
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryPrimitive = string | number | boolean;

/**
 * Configuration options passed when constructing or customizing a FetchService instance.
 */
export interface FetchServiceConfig {
  baseUrl?: string;
  defaultHeaders?: Record<string, string>;
  defaultTimeoutMs?: number;
  defaultDelayMs?: number;
}

/**
 * Per-request options accepted by FetchService methods.
 */
export interface FetchRequestOptions {
  method?: HttpMethod;
  headers?: Record<string, string>;
  query?: Record<string, QueryPrimitive | undefined>;
  body?: unknown;
  timeoutMs?: number;
  /** Optional simulated API latency (ms) for showcasing loading skeletons over static JSON. */
  delayMs?: number;
  signal?: AbortSignal;
  cache?: RequestCache;
}

/**
 * Normalized response envelope returned by FetchService.
 */
export interface FetchServiceResponse<TData> {
  data: TData;
  status: number;
  ok: boolean;
  headers: Headers;
  latencyMs: number;
}

export type FetchErrorCode =
  | "TIMEOUT"
  | "ABORTED"
  | "NETWORK"
  | "HTTP"
  | "INVALID_JSON";

/**
 * Structured error thrown by FetchService so services/repositories can handle failures uniformly.
 */
export class FetchServiceError extends Error {
  public readonly code: FetchErrorCode;
  public readonly status: number | undefined;
  public readonly url: string;

  constructor(
    message: string,
    options: {
      code: FetchErrorCode;
      url: string;
      status?: number;
      cause?: unknown;
    }
  ) {
    super(message);
    this.name = "FetchServiceError";
    this.code = options.code;
    this.status = options.status;
    this.url = options.url;
    if (options.cause !== undefined) {
      (this as Error & { cause?: unknown }).cause = options.cause;
    }
  }
}

/**
 * Extendable HTTP/JSON fetch utility.
 * Subclasses can override `buildUrl`, `buildHeaders`, or `afterResponse` for auth/logging
 * when migrating from static local JSON to a live backend API.
 */
export class FetchService {
  protected readonly baseUrl: string;
  protected readonly defaultHeaders: Record<string, string>;
  protected readonly defaultTimeoutMs: number;
  protected readonly defaultDelayMs: number;

  constructor(config: FetchServiceConfig = {}) {
    this.baseUrl = config.baseUrl ?? "";
    this.defaultHeaders = {
      [HTTP_CONFIG.CONTENT_TYPE_HEADER]: HTTP_CONFIG.APPLICATION_JSON,
      ...config.defaultHeaders,
    };
    this.defaultTimeoutMs = config.defaultTimeoutMs ?? HTTP_CONFIG.DEFAULT_TIMEOUT_MS;
    this.defaultDelayMs = config.defaultDelayMs ?? 0;
  }

  public async get<TData>(
    pathOrUrl: string,
    options: Omit<FetchRequestOptions, "method" | "body"> = {}
  ): Promise<FetchServiceResponse<TData>> {
    return this.request<TData>(pathOrUrl, { ...options, method: "GET" });
  }

  public async post<TData>(
    pathOrUrl: string,
    body?: unknown,
    options: Omit<FetchRequestOptions, "method" | "body"> = {}
  ): Promise<FetchServiceResponse<TData>> {
    return this.request<TData>(pathOrUrl, { ...options, method: "POST", body });
  }

  public async request<TData>(
    pathOrUrl: string,
    options: FetchRequestOptions = {}
  ): Promise<FetchServiceResponse<TData>> {
    const startedAt = Date.now();
    const url = this.buildUrl(pathOrUrl, options.query);
    const delayMs = options.delayMs ?? this.defaultDelayMs;
    const timeoutMs = options.timeoutMs ?? this.defaultTimeoutMs;

    if (delayMs > 0) {
      try {
        await wait(delayMs, options.signal);
      } catch (error) {
        throw new FetchServiceError(HTTP_CONFIG.ERROR_ABORTED, {
          code: "ABORTED",
          url,
          cause: error,
        });
      }
    }

    const controller = new AbortController();
    let timedOut = false;

    const onCallerAbort = (): void => {
      controller.abort();
    };

    if (options.signal) {
      if (options.signal.aborted) {
        throw new FetchServiceError(HTTP_CONFIG.ERROR_ABORTED, {
          code: "ABORTED",
          url,
        });
      }
      options.signal.addEventListener("abort", onCallerAbort, { once: true });
    }

    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    try {
      const response = await fetch(url, {
        method: options.method ?? "GET",
        headers: this.buildHeaders(options.headers),
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
        cache: options.cache,
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new FetchServiceError(`${HTTP_CONFIG.ERROR_HTTP} (${response.status})`, {
          code: "HTTP",
          status: response.status,
          url,
        });
      }

      const data = await this.parseJson<TData>(response, url);
      const normalized: FetchServiceResponse<TData> = {
        data,
        status: response.status,
        ok: response.ok,
        headers: response.headers,
        latencyMs: Date.now() - startedAt,
      };

      return this.afterResponse(normalized);
    } catch (error) {
      if (error instanceof FetchServiceError) {
        throw error;
      }
      if (timedOut) {
        throw new FetchServiceError(HTTP_CONFIG.ERROR_TIMEOUT, {
          code: "TIMEOUT",
          url,
          cause: error,
        });
      }
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new FetchServiceError(HTTP_CONFIG.ERROR_ABORTED, {
          code: "ABORTED",
          url,
          cause: error,
        });
      }
      throw new FetchServiceError(HTTP_CONFIG.ERROR_NETWORK, {
        code: "NETWORK",
        url,
        cause: error,
      });
    } finally {
      clearTimeout(timeoutId);
      options.signal?.removeEventListener("abort", onCallerAbort);
    }
  }

  /**
   * Simulates async latency for local/server-side JSON reads through the same delay pipeline.
   */
  public async simulateDelay(
    delayMs: number = this.defaultDelayMs,
    signal?: AbortSignal
  ): Promise<void> {
    if (delayMs > 0) {
      await wait(delayMs, signal);
    }
  }

  protected buildUrl(
    pathOrUrl: string,
    query?: Record<string, QueryPrimitive | undefined>
  ): string {
    const isAbsolute = /^https?:\/\//i.test(pathOrUrl);
    const base = isAbsolute || !this.baseUrl ? "" : this.baseUrl.replace(/\/+$/, "");
    const path = isAbsolute ? pathOrUrl : `${base}/${pathOrUrl.replace(/^\/+/, "")}`;
    const normalizedPath = !isAbsolute && !this.baseUrl && pathOrUrl.startsWith("/")
      ? pathOrUrl
      : path;

    if (!query) {
      return normalizedPath;
    }

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined) {
        params.set(key, String(value));
      }
    }

    const qs = params.toString();
    if (!qs) {
      return normalizedPath;
    }
    return normalizedPath.includes("?")
      ? `${normalizedPath}&${qs}`
      : `${normalizedPath}?${qs}`;
  }

  protected buildHeaders(extraHeaders?: Record<string, string>): Record<string, string> {
    return {
      ...this.defaultHeaders,
      ...extraHeaders,
    };
  }

  protected async parseJson<TData>(response: Response, url: string): Promise<TData> {
    try {
      return (await response.json()) as TData;
    } catch (error) {
      throw new FetchServiceError(HTTP_CONFIG.ERROR_INVALID_JSON, {
        code: "INVALID_JSON",
        status: response.status,
        url,
        cause: error,
      });
    }
  }

  protected afterResponse<TData>(
    response: FetchServiceResponse<TData>
  ): FetchServiceResponse<TData> {
    return response;
  }
}

export function createFetchService(config?: FetchServiceConfig): FetchService {
  return new FetchService(config);
}

export const fetchService = createFetchService();
