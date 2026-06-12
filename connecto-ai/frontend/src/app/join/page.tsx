"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NavBar } from "@/components/ui/NavBar";
import { Button } from "@/components/ui/Button";
import type { Metadata } from "next";

export default function JoinPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  const handleJoin = () => {
    setError("");
    if (!code.trim()) {
      setError("Please enter a meeting room code.");
      return;
    }
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    setJoining(true);
    console.log("[JoinPage] Joining room:", code.trim(), "as:", name.trim());
    // Simulate join — navigate to meeting room
    setTimeout(() => {
      router.push("/meeting");
    }, 800);
  };

  return (
    <>
      <NavBar />

      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-24 sm:px-6 lg:px-8">
        <div
          className="glass w-full max-w-md rounded-2xl p-6 sm:p-8 animate-fade-up opacity-0"
          style={{ animationDelay: "0ms" }}
        >
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-xl font-semibold tracking-tight text-white">
              Join a Meeting
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Enter the room code shared by the host.
            </p>
          </div>

          {/* Form */}
          <div className="flex flex-col gap-4">
            {/* Name input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="join-name" className="text-xs font-medium text-gray-400">
                Your Name
              </label>
              <input
                id="join-name"
                type="text"
                placeholder="Enter your name…"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                className={[
                  "w-full rounded-xl py-2.5 px-4 text-sm",
                  "glass-card text-gray-200 placeholder:text-gray-600",
                  "focus:outline-none focus:ring-2 focus:ring-brand-500/60",
                  "transition-all duration-150",
                ].join(" ")}
              />
            </div>

            {/* Room code input */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="join-code" className="text-xs font-medium text-gray-400">
                Room Code
              </label>
              <input
                id="join-code"
                type="text"
                placeholder="e.g. CNX-AB1CD"
                value={code}
                onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(""); }}
                onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                className={[
                  "w-full rounded-xl py-2.5 px-4 text-sm font-mono tracking-widest",
                  "glass-card text-gray-200 placeholder:text-gray-600",
                  "focus:outline-none focus:ring-2 focus:ring-brand-500/60",
                  "transition-all duration-150",
                ].join(" ")}
              />
            </div>

            {/* Error message */}
            {error && (
              <p className="text-xs text-red-400" role="alert">
                {error}
              </p>
            )}

            {/* Join button */}
            <Button
              variant="primary"
              size="lg"
              loading={joining}
              onClick={handleJoin}
              className="mt-2 w-full"
            >
              {joining ? "Joining…" : "Join Meeting"}
            </Button>

            {/* Back link */}
            <button
              onClick={() => router.push("/")}
              className="mt-1 text-center text-xs text-gray-600 hover:text-gray-400 transition-colors duration-150"
            >
              ← Back to home
            </button>
          </div>
        </div>
      </main>
    </>
  );
}
