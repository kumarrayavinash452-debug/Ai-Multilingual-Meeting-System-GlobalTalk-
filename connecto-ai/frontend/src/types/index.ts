/**
 * Shared TypeScript types for the Connecto AI frontend.
 * Add domain-specific types in separate files under src/types/ and re-export here.
 */

// ---------------------------------------------------------------------------
// API response envelope
// ---------------------------------------------------------------------------

export interface ApiResponse<T> {
  data: T;
  message?: string;
  errors?: ApiErrorDetail[];
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  /** The field this error applies to, if validation-related */
  field?: string;
}

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------

export interface HealthResponse {
  status: "ok" | "degraded" | "down";
  database: "connected" | "disconnected";
  version: string;
}

// ---------------------------------------------------------------------------
// Participants
// ---------------------------------------------------------------------------

export type { Participant } from "./participant";
