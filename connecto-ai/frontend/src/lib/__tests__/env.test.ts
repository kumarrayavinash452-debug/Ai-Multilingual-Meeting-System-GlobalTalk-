import { describe, it, expect, afterEach, vi } from "vitest";

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("validateEnv", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns ClientEnv when all required vars are present", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://localhost:8000");
    vi.stubEnv("NEXT_PUBLIC_APP_NAME", "Connecto AI");

    // Re-import to pick up stubbed env
    const { validateEnv } = await import("../env");
    const env = validateEnv();

    expect(env.NEXT_PUBLIC_API_URL).toBe("http://localhost:8000");
    expect(env.NEXT_PUBLIC_APP_NAME).toBe("Connecto AI");
  });

  it("throws when a required var is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    vi.stubEnv("NEXT_PUBLIC_APP_NAME", "Connecto AI");

    const { validateEnv } = await import("../env");
    expect(() => validateEnv()).toThrowError(/NEXT_PUBLIC_API_URL/);
  });

  it("lists ALL missing variables in the error message", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    vi.stubEnv("NEXT_PUBLIC_APP_NAME", "");

    const { validateEnv } = await import("../env");
    expect(() => validateEnv()).toThrowError(
      /NEXT_PUBLIC_API_URL[\s\S]*NEXT_PUBLIC_APP_NAME/
    );
  });
});
