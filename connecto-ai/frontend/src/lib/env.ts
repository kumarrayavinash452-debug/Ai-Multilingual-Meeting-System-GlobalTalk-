/**
 * Environment variable validation.
 *
 * Call `validateEnv()` once at app startup (e.g., in layout.tsx).
 * Throws a descriptive error if any required variable is missing,
 * so misconfiguration is caught immediately rather than at runtime.
 */

export interface ClientEnv {
  /** Backend API URL — optional; only required in pages that call the API */
  NEXT_PUBLIC_API_URL: string | undefined;
  NEXT_PUBLIC_APP_NAME: string;
}

/**
 * Validates that all required public environment variables are present.
 * NEXT_PUBLIC_API_URL is optional — it is only needed by pages that call
 * the backend (e.g. health check, invite API). The landing page renders
 * fully without it.
 * Throws an `Error` listing every missing variable if any are absent.
 */
export function validateEnv(): ClientEnv {
  const required = ["NEXT_PUBLIC_APP_NAME"] as const;

  const missing = required.filter(
    (key) => !process.env[key] || process.env[key]!.trim() === ""
  );

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables:\n${missing.map((k) => `  • ${k}`).join("\n")}\n\nCopy .env.local.example to .env.local and set the missing values.`
    );
  }

  return {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? undefined,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME!,
  };
}
