/**
 * Typed HTTP client for communicating with the Connecto AI backend.
 *
 * Usage:
 *   const api = createApiClient(process.env.NEXT_PUBLIC_API_URL!)
 *   const data = await api.get<MyType>('/api/v1/resource')
 */

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ApiClient {
  get<T>(path: string, options?: RequestInit): Promise<T>;
  post<T>(path: string, body: unknown, options?: RequestInit): Promise<T>;
  put<T>(path: string, body: unknown, options?: RequestInit): Promise<T>;
  delete<T>(path: string, options?: RequestInit): Promise<T>;
}

/**
 * Creates a typed API client bound to the given base URL.
 *
 * @param baseUrl - The backend origin, e.g. "http://localhost:8000"
 */
export function createApiClient(baseUrl: string): ApiClient {
  const url = baseUrl.replace(/\/$/, ""); // strip trailing slash

  async function request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers = new Headers({
      "Content-Type": "application/json",
      Accept: "application/json",
      ...((options.headers as Record<string, string>) ?? {}),
    });

    const response = await fetch(`${url}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let code = `HTTP_${response.status}`;
      let message = response.statusText;

      try {
        const body = (await response.json()) as {
          detail?: string | { msg: string; type: string }[];
          code?: string;
        };

        if (typeof body.detail === "string") {
          message = body.detail;
        } else if (Array.isArray(body.detail) && body.detail.length > 0) {
          message = body.detail.map((d) => d.msg).join("; ");
        }

        if (body.code) code = body.code;
      } catch {
        // Response body is not JSON — use status text
      }

      throw new ApiError(response.status, code, message);
    }

    // 204 No Content — return undefined cast to T
    if (response.status === 204) {
      return undefined as unknown as T;
    }

    return response.json() as Promise<T>;
  }

  return {
    get<T>(path: string, options?: RequestInit) {
      return request<T>(path, { ...options, method: "GET" });
    },
    post<T>(path: string, body: unknown, options?: RequestInit) {
      return request<T>(path, {
        ...options,
        method: "POST",
        body: JSON.stringify(body),
      });
    },
    put<T>(path: string, body: unknown, options?: RequestInit) {
      return request<T>(path, {
        ...options,
        method: "PUT",
        body: JSON.stringify(body),
      });
    },
    delete<T>(path: string, options?: RequestInit) {
      return request<T>(path, { ...options, method: "DELETE" });
    },
  };
}
