"use client";

import { useRouter } from "next/navigation";

export interface HeroSectionProps {
  onStartMeeting?: () => void;
  onJoinMeeting?: () => void;
}

export function HeroSection({ onStartMeeting, onJoinMeeting }: HeroSectionProps) {
  const router = useRouter();

  const handleInvite = () => {
    router.push("/invite");
  };
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8"
    >
      {/* Decorative radial gradient overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-hero-gradient"
      />

      {/* Subtle grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-6 text-center">
        {/* Badge */}
        <div
          className={[
            "animate-fade-in opacity-0",
            "inline-flex items-center gap-2 rounded-full px-3 py-1",
            "glass text-xs font-medium text-brand-400",
          ].join(" ")}
          style={{ animationDelay: "100ms" }}
        >
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-brand-400"
          />
          AI-Powered Meeting Platform
        </div>

        {/* H1 — single h1 on the page */}
        <h1
          id="hero-heading"
          className={[
            "animate-fade-up opacity-0",
            "text-balance text-4xl font-black tracking-[0.15em] text-white",
            "sm:text-5xl lg:text-7xl",
          ].join(" ")}
          style={{ animationDelay: "200ms" }}
        >
          GLOBALTALK
        </h1>

        {/* Subtitle */}
        <p
          className={[
            "animate-fade-up opacity-0",
            "max-w-md text-balance text-lg font-light text-gray-400 sm:text-xl",
          ].join(" ")}
          style={{ animationDelay: "350ms" }}
        >
          Break Language Barriers
        </p>

        {/* CTA — single centered Invite button */}
        <div
          className={[
            "animate-fade-up opacity-0",
            "mt-4 flex flex-col items-center",
          ].join(" ")}
          style={{ animationDelay: "500ms" }}
        >
          {/* Outer glow ring */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-brand-500 via-purple-500 to-cyan-500 opacity-60 blur-lg"
            />
            <button
              onClick={handleInvite}
              className={[
                "relative flex items-center gap-3 rounded-xl px-10 py-4",
                "bg-gradient-to-r from-brand-600 to-brand-500",
                "text-base font-semibold tracking-wide text-white",
                "shadow-xl shadow-brand-500/30",
                "transition-all duration-200",
                "hover:from-brand-500 hover:to-cyan-500 hover:shadow-2xl hover:shadow-brand-500/40 hover:-translate-y-0.5",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
                "active:scale-95",
              ].join(" ")}
            >
              {/* Invite icon */}
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
              >
                <circle cx="8" cy="7" r="3" stroke="white" strokeWidth="1.6" />
                <path
                  d="M2 17c0-3.3 2.7-5 6-5"
                  stroke="white"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M15 11v6M12 14h6"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              Invite Participants
            </button>
          </div>

          {/* Sub-label */}
          <p className="mt-3 text-xs text-gray-600">
            Select participants and start your AI-powered meeting
          </p>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        aria-hidden="true"
        className="animate-fade-in absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0"
        style={{ animationDelay: "900ms" }}
      >
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs tracking-widest text-gray-600">SCROLL</span>
          <div className="h-8 w-px bg-gradient-to-b from-gray-600 to-transparent" />
        </div>
      </div>

      {/* Bottom-right corner tagline */}
      <p
        className="animate-fade-in opacity-0 absolute bottom-6 right-6 text-[10px] font-medium tracking-widest text-gray-600 uppercase"
        style={{ animationDelay: "1000ms" }}
      >
        AI Multilingual Meeting System
      </p>
    </section>
  );
}
