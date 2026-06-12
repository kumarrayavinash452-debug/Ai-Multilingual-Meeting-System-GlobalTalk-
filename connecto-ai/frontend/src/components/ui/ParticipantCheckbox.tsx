"use client";

import type { Participant } from "@/types/participant";

// ---------------------------------------------------------------------------
// ParticipantCheckbox
// A single selectable participant row — avatar, name, checkbox.
// Fluent UI aesthetic: glass surface, smooth check transition.
// ---------------------------------------------------------------------------

export interface ParticipantCheckboxProps {
  participant: Participant;
  checked: boolean;
  onChange: (id: string, checked: boolean) => void;
}

export function ParticipantCheckbox({
  participant,
  checked,
  onChange,
}: ParticipantCheckboxProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(participant.id, e.target.checked);
  };

  return (
    <label
      htmlFor={`participant-${participant.id}`}
      className={[
        "group flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3",
        "transition-all duration-150",
        checked
          ? "glass border-brand-500/40 bg-brand-500/10"
          : "glass-card hover:border-white/15 hover:bg-white/[0.06]",
      ].join(" ")}
    >
      {/* Hidden native checkbox — accessible, keyboard navigable */}
      <input
        id={`participant-${participant.id}`}
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        className="sr-only"
        aria-checked={checked}
      />

      {/* Custom checkbox indicator */}
      <span
        aria-hidden="true"
        className={[
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
          "transition-all duration-150",
          checked
            ? "border-brand-500 bg-brand-500"
            : "border-white/20 bg-white/5 group-hover:border-white/40",
        ].join(" ")}
      >
        {checked && (
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2 6l3 3 5-5"
              stroke="white"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>

      {/* Avatar */}
      <span
        aria-hidden="true"
        className={[
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
          "text-xs font-semibold tracking-wide",
          "transition-colors duration-150",
          checked
            ? "bg-brand-500/30 text-brand-300"
            : "bg-white/10 text-gray-400",
        ].join(" ")}
      >
        {participant.initials}
      </span>

      {/* Name + optional role */}
      <div className="min-w-0 flex-1">
        <p
          className={[
            "truncate text-sm font-medium transition-colors duration-150",
            checked ? "text-white" : "text-gray-300",
          ].join(" ")}
        >
          {participant.name}
        </p>
        {participant.role && (
          <p className="truncate text-xs text-gray-600">{participant.role}</p>
        )}
      </div>
    </label>
  );
}
