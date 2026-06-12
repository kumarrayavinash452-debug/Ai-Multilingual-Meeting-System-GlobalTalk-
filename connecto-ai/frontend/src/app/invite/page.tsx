import { NavBar } from "@/components/ui/NavBar";
import { InvitePanel } from "@/components/ui/InvitePanel";
import type { Participant } from "@/types/participant";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Invite Participants",
  description: "Select and invite participants to your Connecto AI meeting.",
};

// ---------------------------------------------------------------------------
// Mock participant data (no backend yet)
// ---------------------------------------------------------------------------

const MOCK_PARTICIPANTS: Participant[] = [
  {
    id: "1",
    name: "Paolo Pialorsi",
    initials: "PP",
    role: "Meeting Host",
  },
  {
    id: "2",
    name: "Rabia Williams",
    initials: "RW",
    role: "Participant",
  },
  {
    id: "3",
    name: "Abram Jackson",
    initials: "AJ",
    role: "Participant",
  },
];

// ---------------------------------------------------------------------------
// Page — Server Component shell, InvitePanel is a Client Component
// ---------------------------------------------------------------------------

export default function InvitePage() {
  return (
    <>
      <NavBar />

      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-24 sm:px-6 lg:px-8">
        {/* Page card */}
        <div
          className={[
            "glass w-full max-w-lg rounded-2xl p-6 sm:p-8",
            "animate-fade-up opacity-0",
          ].join(" ")}
          style={{ animationDelay: "0ms" }}
        >
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-xl font-semibold tracking-tight text-white">
              Invite Participants
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Select people to join your meeting.
            </p>
          </div>

          {/* Invite panel — all interactive state lives here */}
          <InvitePanel participants={MOCK_PARTICIPANTS} />
        </div>
      </main>
    </>
  );
}
