"use client";

import { useRouter } from "next/navigation";
import { Button } from "./Button";

export interface HeroSectionProps {
  onStartMeeting?: () => void;
  onJoinMeeting?: () => void;
}

export function HeroSection({ onStartMeeting, onJoinMeeting }: HeroSectionProps) {
  const router = useRouter();

  const handleStart = () => {
    onStartMeeting?.();
    router.push("/meeting");
  };

  const handleJoin = () => {
    onJoinMeeting?.();
    router.push("/join");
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
          CONNECTO AI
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

        {/* CTA buttons */}
        <div
          className={[
            "animate-fade-up opacity-0",
            "mt-2 flex flex-col items-center gap-3 sm:flex-row sm:gap-4",
          ].join(" ")}
          style={{ animationDelay: "500ms" }}
        >
          <Button
            variant="primary"
            size="lg"
            onClick={handleStart}
            className="w-full min-w-[180px] sm:w-auto"
          >
            Start Meeting
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={handleJoin}
            className={[
              "w-full min-w-[180px] sm:w-auto",
              "border-white/20 bg-white/5 text-white hover:bg-white/10",
            ].join(" ")}
          >
            Join Meeting
          </Button>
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
    </section>
  );
}
