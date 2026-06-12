import { describe, it, expect, beforeEach, vi } from "vitest";
import { createApiClient, ApiError } from "../api";

// ---------------------------------------------------------------------------
// Mock fetch
// ---------------------------------------------------------------------------

const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

function mockResponse(status: number, body: unknown) {
  mockFetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    statusText: String(status),
    json: () => Promise.resolve(body),
  } as Response);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("createApiClient", () => {
  const api = createApiClient("http://localhost:8000");

  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("GET — returns parsed JSON on 200", async () => {
    mockResponse(200, { status: "ok" });
    const result = await api.get<{ status: string }>("/api/v1/health");
    expect(result.status).toBe("ok");
  });

  it("GET — throws ApiError on 404", async () => {
    mockResponse(404, { detail: "Not found" });
    await expect(api.get("/missing")).rejects.toBeInstanceOf(ApiError);
  });

  it("GET — ApiError carries the correct status code", async () => {
    mockResponse(500, { detail: "Server error" });
    try {
      await api.get("/error");
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect((err as ApiError).status).toBe(500);
    }
  });

  it("POST — sends JSON body with correct Content-Type", async () => {
    mockResponse(201, { id: "123" });
    await api.post("/resource", { name: "test" });

    const [, options] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect((options.headers as Headers).get("Content-Type")).toBe(
      "application/json"
    );
    expect(options.body).toBe(JSON.stringify({ name: "test" }));
  });

  it("strips trailing slash from base URL", async () => {
    const apiWithSlash = createApiClient("http://localhost:8000/");
    mockResponse(200, {});
    await apiWithSlash.get("/path");
    expect(mockFetch.mock.calls[0][0]).toBe("http://localhost:8000/path");
  });
});
