/**
 * Participant domain types.
 */

export interface Participant {
  id: string;
  name: string;
  /** Display initials derived from name */
  initials: string;
  /** Optional role or status label */
  role?: string;
}
