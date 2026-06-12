"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Participant } from "@/types/participant";
import { Button } from "./Button";
import { ParticipantCheckbox } from "./ParticipantCheckbox";

// ---------------------------------------------------------------------------
// InvitePanel
// Search, multi-select, selected count, and Invite action.
// After invite success → navigates to /meeting room.
// ---------------------------------------------------------------------------

/** Invite lifecycle: idle → inviting (async sim) → invited → navigate */
type InviteStatus = "idle" | "inviting" | "invited";

export interface InvitePanelProps {
  participants: Participant[];
  onInvite?: (selectedIds: string[]) => void;
}

export function InvitePanel({ participants, onInvite }: InvitePanelProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<InviteStatus>("idle");

  // After showing "Invited!" for 1.2s → go to meeting room
  useEffect(() => {
    if (status !== "invited") return;
    const timer = setTimeout(() => {
      router.push("/meeting");
    }, 1200);
    return () => clearTimeout(timer);
  }, [status, router]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return participants;
    return participants.filter((p) => p.name.toLowerCase().includes(q));
  }, [participants, query]);

  const handleToggle = useCallback((id: string, checked: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
    setStatus("idle");
  }, []);

  const handleSelectAll = () => {
    if (allFilteredSelected) {
      setSelected((prev) => {
        const next = new Set(prev);
        filtered.forEach((p) => next.delete(p.id));
        return next;
      });
    } else {
      setSelected((prev) => {
        const next = new Set(prev);
        filtered.forEach((p) => next.add(p.id));
        return next;
      });
    }
    setStatus("idle");
  };

  const handleInvite = () => {
    if (selected.size === 0 || status === "inviting") return;
    const ids = Array.from(selected);
    console.log("[InvitePanel] Inviting participants:", ids);
    setStatus("inviting");
    setTimeout(() => {
      onInvite?.(ids);
      setStatus("invited");
      console.log("[InvitePanel] Invite sent for:", ids);
    }, 600);
  };

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((p) => selected.has(p.id));
  const selectedCount = selected.size;

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Search box */}
      <div className="relative">
        {/* Search icon */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle
              cx="7"
              cy="7"
              r="4.5"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M10.5 10.5L13.5 13.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <input
          type="search"
          role="searchbox"
          aria-label="Search participants"
          placeholder="Search participants…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={[
            "w-full rounded-xl py-2.5 pl-9 pr-4 text-sm",
            "glass-card text-gray-200 placeholder:text-gray-600",
            "focus:outline-none focus:ring-2 focus:ring-brand-500/60 focus:ring-offset-0",
            "transition-all duration-150",
          ].join(" ")}
        />
        {/* Clear button */}
        {query && (
          <button
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className={[
              "absolute right-3 top-1/2 -translate-y-1/2",
              "rounded p-0.5 text-gray-500 hover:text-gray-300",
              "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500",
              "transition-colors duration-150",
            ].join(" ")}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 2l10 10M12 2L2 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Header row: result count + select-all toggle */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs text-gray-600">
          {filtered.length === participants.length
            ? `${participants.length} participant${participants.length !== 1 ? "s" : ""}`
            : `${filtered.length} of ${participants.length} match`}
        </span>
        {filtered.length > 0 && (
          <button
            onClick={handleSelectAll}
            className={[
              "text-xs font-medium transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500 rounded",
              allFilteredSelected
                ? "text-brand-400 hover:text-brand-300"
                : "text-gray-500 hover:text-gray-300",
            ].join(" ")}
          >
            {allFilteredSelected ? "Deselect all" : "Select all"}
          </button>
        )}
      </div>

      {/* Participant list */}
      <ul
        role="group"
        aria-label="Participants"
        className="flex flex-col gap-2"
      >
        {filtered.length > 0 ? (
          filtered.map((participant) => (
            <li key={participant.id}>
              <ParticipantCheckbox
                participant={participant}
                checked={selected.has(participant.id)}
                onChange={handleToggle}
              />
            </li>
          ))
        ) : (
          <li className="py-8 text-center text-sm text-gray-600">
            No participants match &ldquo;{query}&rdquo;
          </li>
        )}
      </ul>

      {/* Footer: selected count + invite button */}
      <div className="mt-2 flex items-center justify-between gap-4 border-t border-white/5 pt-4">
        {/* Selected count badge */}
        <div className="flex items-center gap-2">
          <span
            aria-live="polite"
            aria-atomic="true"
            className="text-sm text-gray-400"
          >
            {selectedCount > 0 ? (
              <>
                <span className="font-semibold text-white">{selectedCount}</span>
                {" "}selected
              </>
            ) : (
              "No one selected"
            )}
          </span>
        </div>

        {/* Invite button */}
        <Button
          variant="primary"
          size="md"
          disabled={selectedCount === 0 || status === "inviting"}
          loading={status === "inviting"}
          onClick={handleInvite}
          aria-label={
            selectedCount > 0
              ? `Invite ${selectedCount} participant${selectedCount !== 1 ? "s" : ""}`
              : "Invite participants"
          }
        >
          {status === "invited" ? (
            <>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3 8l3.5 3.5L13 4"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Invited!
            </>
          ) : (
            <>
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8 2v12M2 8h12"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              Invite{selectedCount > 0 ? ` (${selectedCount})` : ""}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
