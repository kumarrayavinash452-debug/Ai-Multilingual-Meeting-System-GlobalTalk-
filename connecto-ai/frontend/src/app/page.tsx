import { NavBar } from "@/components/ui/NavBar";
import { HeroSection } from "@/components/ui/HeroSection";
import { FeatureCard } from "@/components/ui/FeatureCard";
import {
  IconTranslation,
  IconPerspective,
  IconAssistant,
  IconSummary,
} from "@/components/icons";

// ---------------------------------------------------------------------------
// Feature data
// ---------------------------------------------------------------------------

const features = [
  {
    icon: <IconTranslation />,
    title: "Real-Time Translation",
    description:
      "Live speech-to-speech translation so every participant speaks and hears in their native language — zero lag.",
  },
  {
    icon: <IconPerspective />,
    title: "Perspective Switching",
    description:
      "Toggle between any speaker's viewpoint in real time to fully understand context from every angle.",
  },
  {
    icon: <IconAssistant />,
    title: "AI Meeting Assistant",
    description:
      "Context-aware AI available throughout your meeting — answers questions, surfaces insights, and keeps you on track.",
  },
  {
    icon: <IconSummary />,
    title: "Smart Summaries",
    description:
      "Automatic post-meeting summaries complete with decisions, action items, and next steps — delivered instantly.",
  },
] as const;

// ---------------------------------------------------------------------------
// Page — Server Component
// ---------------------------------------------------------------------------

export default function HomePage() {
  return (
    <>
      {/* Sticky navigation */}
      <NavBar links={[{ label: "Invite", href: "/invite" }]} />

      <main>
        {/* Hero — above the fold */}
        <HeroSection />

        {/* Features section */}
        <section
          aria-labelledby="features-heading"
          className="relative mx-auto max-w-screen-xl px-4 pb-32 pt-4 sm:px-6 lg:px-8"
        >
          {/* Section heading (visually hidden — cards carry the content) */}
          <h2
            id="features-heading"
            className="mb-12 text-center text-xs font-semibold uppercase tracking-[0.3em] text-gray-600"
          >
            Platform Capabilities
          </h2>

          {/* Feature cards grid — 1 col mobile / 2 col tablet / 4 col desktop */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <FeatureCard
                key={feature.title}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                animationDelay={`${index * 100}ms`}
              />
            ))}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center">
        <p className="text-xs text-gray-700">
          &copy; {new Date().getFullYear()} Connecto AI. All rights reserved.
        </p>
      </footer>
    </>
  );
}
