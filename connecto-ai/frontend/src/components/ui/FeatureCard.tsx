"use client";

import type { ReactNode } from "react";

// ---------------------------------------------------------------------------
// FeatureCard
// Glassmorphism card presenting a single product feature.
// Fluent UI aesthetic: acrylic surface, hover elevation, clean hierarchy.
// ---------------------------------------------------------------------------

export interface FeatureCardProps {
  /** Decorative icon — should include aria-hidden="true" */
  icon: ReactNode;
  /** Feature title — rendered as <h3> */
  title: string;
  /** Short feature description */
  description: string;
  /** Additional Tailwind classes */
  className?: string;
  /** Animation delay for staggered entrance (CSS value, e.g. "200ms") */
  animationDelay?: string;
}

export function FeatureCard({
  icon,
  title,
  description,
  className = "",
  animationDelay,
}: FeatureCardProps) {
  return (
    <article
      className={[
        // Entrance animation
        "animate-fade-up opacity-0",
        // Glassmorphism surface
        "glass-card rounded-2xl p-6",
        // Hover elevation (Fluent depth cue)
        "group cursor-default",
        "transition-all duration-300 ease-out",
        "hover:-translate-y-1 hover:border-white/15 hover:shadow-lg hover:shadow-brand-500/10",
        className,
      ].join(" ")}
      style={animationDelay ? { animationDelay } : undefined}
    >
      {/* Icon container */}
      <div
        className={[
          "mb-4 flex h-10 w-10 items-center justify-center rounded-xl",
          "bg-brand-500/15 text-brand-400",
          "transition-colors duration-300 group-hover:bg-brand-500/25 group-hover:text-brand-300",
        ].join(" ")}
      >
        {icon}
      </div>

      {/* Title */}
      <h3 className="mb-2 text-sm font-semibold tracking-wide text-white">
        {title}
      </h3>

      {/* Description */}
      <p className="text-sm leading-relaxed text-gray-500">{description}</p>
    </article>
  );
}
