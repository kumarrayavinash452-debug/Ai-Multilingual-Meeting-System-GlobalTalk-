"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { NavBar } from "@/components/ui/NavBar";

// ─────────────────────────────────────────────────────────────────────────────
// Language data — code, display label, emoji flag, BCP-47 locale for TTS/STT
// ─────────────────────────────────────────────────────────────────────────────
const LANGUAGES = [
  { code: "en", label: "English",    flag: "🇺🇸", bcp47: "en-US" },
  { code: "es", label: "Spanish",    flag: "🇪🇸", bcp47: "es-ES" },
  { code: "fr", label: "French",     flag: "🇫🇷", bcp47: "fr-FR" },
  { code: "de", label: "German",     flag: "🇩🇪", bcp47: "de-DE" },
  { code: "zh", label: "Chinese",    flag: "🇨🇳", bcp47: "zh-CN" },
  { code: "ja", label: "Japanese",   flag: "🇯🇵", bcp47: "ja-JP" },
  { code: "ar", label: "Arabic",     flag: "🇸🇦", bcp47: "ar-SA" },
  { code: "pt", label: "Portuguese", flag: "🇧🇷", bcp47: "pt-BR" },
  { code: "hi", label: "Hindi",      flag: "🇮🇳", bcp47: "hi-IN" },
  { code: "ru", label: "Russian",    flag: "🇷🇺", bcp47: "ru-RU" },
  { code: "ur", label: "Urdu",       flag: "🇵🇰", bcp47: "ur-PK" },
  { code: "tr", label: "Turkish",    flag: "🇹🇷", bcp47: "tr-TR" },
  { code: "it", label: "Italian",    flag: "🇮🇹", bcp47: "it-IT" },
  { code: "ko", label: "Korean",     flag: "🇰🇷", bcp47: "ko-KR" },
];

function getLang(code: string) {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

// ─────────────────────────────────────────────────────────────────────────────
// MyMemory Translation API (free, no key required)
// Uses full BCP-47 locale pairs (e.g. en-US|ja-JP) as required by MyMemory
// ─────────────────────────────────────────────────────────────────────────────
async function translateText(
  text: string,
  sourceLangCode: string,
  targetLangCode: string,
): Promise<string> {
  // Same language — no translation needed
  if (sourceLangCode === targetLangCode) return text;

  // MyMemory requires full BCP-47 locale codes like "en-US|ja-JP"
  const sourceBcp47 = getLang(sourceLangCode).bcp47;
  const targetBcp47 = getLang(targetLangCode).bcp47;

  // Extra guard: if both locales are the same after lookup, skip API
  if (sourceBcp47 === targetBcp47) return text;

  try {
    const langPair = `${sourceBcp47}|${targetBcp47}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(langPair)}`;
    console.log(`[Translation] ${sourceBcp47} → ${targetBcp47}:`, text);

    const res  = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json() as {
      responseStatus: number;
      responseData: { translatedText: string };
      responseDetails?: string;
    };

    console.log("[Translation] Response:", data.responseStatus, data.responseData?.translatedText);

    if (data.responseStatus === 200 && data.responseData?.translatedText) {
      const result = data.responseData.translatedText;
      // MyMemory sometimes echoes the error message as translated text
      if (
        result.toLowerCase().includes("please specify") ||
        result.toLowerCase().includes("invalid language") ||
        result.toLowerCase().includes("quota")
      ) {
        throw new Error(`API error in response: ${result}`);
      }
      return result;
    }
    throw new Error(`Status ${data.responseStatus}: ${data.responseDetails ?? "unknown"}`);
  } catch (err) {
    console.error("[Translation] Error:", err);
    throw err; // re-throw so caller can show error toast
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Browser TTS — speaks text in the given BCP-47 locale
// ─────────────────────────────────────────────────────────────────────────────
function speakText(text: string, bcp47: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utt  = new SpeechSynthesisUtterance(text);
  utt.lang   = bcp47;
  utt.rate   = 0.92;
  utt.pitch  = 1;
  // Pick the best matching voice
  const voices = window.speechSynthesis.getVoices();
  const voice  =
    voices.find((v) => v.lang === bcp47) ??
    voices.find((v) => v.lang.startsWith(bcp47.split("-")[0])) ??
    undefined;
  if (voice) utt.voice = voice;
  window.speechSynthesis.speak(utt);
}

// ─────────────────────────────────────────────────────────────────────────────
// Types & mock data
// ─────────────────────────────────────────────────────────────────────────────
interface RoomParticipant {
  id: string;
  name: string;
  initials: string;
  role: string;
  color: string;
  speaksLang: string;
}

const PARTICIPANTS: RoomParticipant[] = [
  { id: "1", name: "Paolo Pialorsi", initials: "PP", role: "Host",        color: "#f97316", speaksLang: "it" },
  { id: "2", name: "Rabia Williams", initials: "RW", role: "Participant", color: "#eab308", speaksLang: "ur" },
  { id: "3", name: "Abram Jackson",  initials: "AJ", role: "Participant", color: "#ec4899", speaksLang: "en" },
  { id: "4", name: "Sara Chen",      initials: "SC", role: "Participant", color: "#06b6d4", speaksLang: "zh" },
  { id: "5", name: "Marco Rossi",    initials: "MR", role: "Participant", color: "#f59e0b", speaksLang: "es" },
];

function buildDefaultLangMap(): Record<string, string> {
  const map: Record<string, string> = { you: "en" };
  PARTICIPANTS.forEach((p) => { map[p.id] = "en"; });
  return map;
}

const ROOM_ID = "CNX-" + Math.random().toString(36).slice(2, 7).toUpperCase();

// ─────────────────────────────────────────────────────────────────────────────
// SpeechRecognition browser type shim
// ─────────────────────────────────────────────────────────────────────────────
declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// MiniLangDropdown — per-tile compact language picker
// ─────────────────────────────────────────────────────────────────────────────
function MiniLangDropdown({
  selected, onChange, onStopPropagation,
}: {
  selected: string;
  onChange: (code: string) => void;
  onStopPropagation: (e: React.MouseEvent) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = getLang(selected);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative z-40" onClick={onStopPropagation}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        title={`Hear in: ${current.label}`}
        className={[
          "flex items-center gap-1 rounded-lg px-1.5 py-1 text-xs font-medium",
          "bg-black/50 backdrop-blur-sm hover:bg-black/70 transition-all duration-150",
          open ? "ring-1 ring-brand-400" : "",
        ].join(" ")}
      >
        <span className="text-sm leading-none">{current.flag}</span>
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none"
          className={`text-gray-400 transition-transform duration-150 ${open ? "rotate-180" : ""}`}>
          <path d="M1 2.5l3 3 3-3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute bottom-full left-0 mb-1 w-44 overflow-hidden rounded-xl glass shadow-xl shadow-black/60 animate-fade-in opacity-0"
          style={{ animationDelay: "0ms", zIndex: 9999 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="border-b border-white/5 px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">
              Translate &amp; play in
            </p>
          </div>
          <div className="max-h-52 overflow-y-auto py-0.5">
            {LANGUAGES.map((lang) => (
              <button key={lang.code}
                onClick={(e) => { e.stopPropagation(); onChange(lang.code); setOpen(false); }}
                className={[
                  "flex w-full items-center gap-2 px-3 py-2 text-xs transition-colors duration-100",
                  lang.code === selected
                    ? "bg-brand-500/25 text-brand-300"
                    : "text-gray-300 hover:bg-white/10 hover:text-white",
                ].join(" ")}
              >
                <span className="text-sm leading-none">{lang.flag}</span>
                <span className="flex-1 text-left">{lang.label}</span>
                {lang.code === selected && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M1.5 5l2.5 2.5L8.5 2" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SmallTile
// ─────────────────────────────────────────────────────────────────────────────
function SmallTile({
  participant, isActive, hearLang, onHearLangChange, onClick, isPlaying,
}: {
  participant: RoomParticipant;
  isActive: boolean;
  hearLang: string;
  onHearLangChange: (id: string, code: string) => void;
  onClick: () => void;
  isPlaying: boolean;
}) {
  const speaksInfo = getLang(participant.speaksLang ?? "en");
  const hearInfo   = getLang(hearLang);

  return (
    <div
      className={[
        "relative w-full overflow-visible rounded-2xl transition-all duration-200 cursor-pointer select-none",
        isActive  ? "ring-2 ring-brand-400" : "",
        isPlaying ? "ring-2 ring-green-400 shadow-lg shadow-green-500/20" : "",
        !isActive && !isPlaying ? "hover:ring-1 hover:ring-white/20" : "",
      ].join(" ")}
      onClick={onClick}
    >
      <div
        className="relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl"
        style={{ background: `linear-gradient(135deg, ${participant.color}55 0%, ${participant.color}22 100%)` }}
      >
        {/* Speaks flag */}
        <div className="absolute left-1.5 top-1.5 z-10 rounded-md bg-black/50 px-1 py-0.5"
          title={`Speaks: ${speaksInfo.label}`}>
          <span className="text-[10px] leading-none">{speaksInfo.flag}</span>
        </div>

        {/* Playing indicator */}
        {isPlaying && (
          <div className="absolute right-1.5 top-1.5 z-10 flex items-center gap-1 rounded-full bg-green-500/90 px-1.5 py-0.5">
            <span className="h-1 w-1 rounded-full bg-white animate-pulse" />
            <span className="text-[8px] font-bold text-white">PLAYING</span>
          </div>
        )}

        {/* Avatar */}
        <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
          style={{ backgroundColor: participant.color }}>
          {participant.initials}
        </div>
        <p className="relative z-10 mt-1 text-xs font-medium text-white truncate px-2">
          {participant.name.split(" ")[0]}
        </p>

        {/* Controls + language dropdown */}
        <div className="relative z-10 mt-2 flex items-center gap-1.5 px-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/60">
            <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="5" width="8" height="6" rx="1" stroke="white" strokeWidth="1.5" />
              <path d="M10 8l4-2v4l-4-2" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/60">
            <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
              <path d="M8 3a2.5 2.5 0 0 1 2.5 2.5v3a2.5 2.5 0 0 1-5 0v-3A2.5 2.5 0 0 1 8 3z" stroke="white" strokeWidth="1.5" />
              <path d="M5 9a3 3 0 0 0 6 0M8 12v1.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <MiniLangDropdown
            selected={hearLang}
            onChange={(code) => onHearLangChange(participant.id, code)}
            onStopPropagation={(e) => e.stopPropagation()}
          />
        </div>
      </div>

      {/* Hear-in label */}
      <div className={[
        "flex items-center justify-center gap-1 py-0.5 text-[9px]",
        isPlaying ? "text-green-400 font-semibold" : "text-gray-600",
      ].join(" ")}>
        <span>{isPlaying ? "▶ playing" : "hear in"}</span>
        <span className="text-xs leading-none">{hearInfo.flag}</span>
        <span className={isPlaying ? "font-bold" : "font-medium text-gray-500"}>{hearInfo.label}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MainLangSelector — "You" panel language picker
// ─────────────────────────────────────────────────────────────────────────────
function MainLangSelector({
  selected, onChange, label,
}: {
  selected: string;
  onChange: (code: string) => void;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = getLang(selected);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative z-30">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={`${label}: ${current.label}`}
        className={[
          "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium",
          "glass transition-all duration-150 hover:bg-white/10",
          open ? "ring-2 ring-brand-500/60" : "",
        ].join(" ")}
      >
        <span className="text-base leading-none">{current.flag}</span>
        <span className="text-white">{current.label}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
          className={`text-gray-400 transition-transform duration-150 ${open ? "rotate-180" : ""}`}>
          <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-2xl glass shadow-xl shadow-black/40 animate-fade-in opacity-0"
          style={{ animationDelay: "0ms" }}>
          <div className="border-b border-white/5 px-4 py-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">{label}</p>
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            {LANGUAGES.map((lang) => (
              <button key={lang.code}
                onClick={() => { onChange(lang.code); setOpen(false); }}
                className={[
                  "flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-100",
                  lang.code === selected
                    ? "bg-brand-500/20 text-brand-300"
                    : "text-gray-300 hover:bg-white/10 hover:text-white",
                ].join(" ")}
              >
                <span className="text-base">{lang.flag}</span>
                <span className="flex-1 text-left">{lang.label}</span>
                {lang.code === selected && (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 7l3.5 3.5L12 3" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Meeting Page
// ─────────────────────────────────────────────────────────────────────────────
export default function MeetingPage() {
  const router = useRouter();

  // ── Core state ──
  const [muted, setMuted]                     = useState(false);
  const [videoOff, setVideoOff]               = useState(false);
  const [translating, setTranslating]         = useState(true);
  const [activeSpeakerId, setActiveSpeakerId] = useState<string>("you");
  const [ended, setEnded]                     = useState(false);
  const [micLevel, setMicLevel]               = useState(0);

  // Per-participant "hear in" language map (participantId → langCode)
  const [hearLangs, setHearLangs] = useState<Record<string, string>>(buildDefaultLangMap);

  // "You" panel speak-in language (what language you are speaking in)
  const [mySpokenLang, setMySpokenLang] = useState("en");

  // Speech / translation state
  const [isListening, setIsListening]           = useState(false);
  const [transcript, setTranscript]             = useState("");
  const [translationCache, setTranslationCache] = useState<Record<string, string>>({});
  // { langCode → translated text } — built when you click each tile
  const [playingForId, setPlayingForId]         = useState<string | null>(null);
  const [translatingForId, setTranslatingForId] = useState<string | null>(null);
  const [toast, setToast]                       = useState<string | null>(null);

  // Refs
  const streamRef      = useRef<MediaStream | null>(null);
  const analyserRef    = useRef<AnalyserNode | null>(null);
  const animFrameRef   = useRef<number>(0);
  const audioCtxRef    = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const toastTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Microphone audio meter ──
  const startMic = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamRef.current = stream;
      const ctx      = new AudioContext();
      audioCtxRef.current = ctx;
      const source   = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch { console.warn("[Meeting] Mic access denied."); }
  }, []);

  const stopMic = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close();
    streamRef.current = null; analyserRef.current = null;
    setMicLevel(0);
  }, []);

  useEffect(() => { startMic(); return () => stopMic(); }, [startMic, stopMic]);

  const handleMuteToggle = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (next) { audioCtxRef.current?.suspend(); setMicLevel(0); }
      else        audioCtxRef.current?.resume();
      return next;
    });
  }, []);

  // ── Toast helper ──
  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  // ── Speech Recognition ──
  // Restarts recognition with the currently selected "my language" BCP-47
  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SR) {
      showToast("❌ Speech recognition not supported. Use Chrome or Edge.");
      return;
    }
    // Clear previous transcript & cache when starting a new utterance
    setTranscript("");
    setTranslationCache({});
    setPlayingForId(null);

    const rec  = new SR();
    recognitionRef.current = rec;
    rec.lang           = getLang(mySpokenLang).bcp47;  // recognise in "your" language
    rec.interimResults = true;
    rec.continuous     = false;
    rec.maxAlternatives = 1;

    rec.onstart  = () => setIsListening(true);
    rec.onend    = () => setIsListening(false);

    rec.onresult = (e: SpeechRecognitionEvent) => {
      let interim = "";
      let final   = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t;
        else interim += t;
      }
      setTranscript(final || interim);
    };

    rec.onerror = (e: SpeechRecognitionErrorEvent) => {
      console.warn("[Speech] Error:", e.error);
      setIsListening(false);
      if (e.error === "not-allowed") showToast("❌ Microphone permission denied.");
    };

    rec.start();
  }, [mySpokenLang, showToast]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  // ── Handle participant tile click ──
  // Translates the last transcript from mySpokenLang → participant's hearLang,
  // plays TTS, caches the result so re-clicking the same tile replays instantly.
  const handleTileClick = useCallback(async (participantId: string) => {
    setActiveSpeakerId(participantId);
    if (participantId === "you") return;
    if (!transcript.trim()) {
      showToast("💬 Speak something first, then tap a participant.");
      return;
    }
    if (!translating) return;

    const targetLangCode = hearLangs[participantId] ?? "en";
    const targetLang     = getLang(targetLangCode);
    const cacheKey       = `${participantId}::${targetLangCode}`;

    // If already cached for this participant+language, replay immediately
    if (translationCache[cacheKey]) {
      const cached = translationCache[cacheKey];
      speakText(cached, targetLang.bcp47);
      setPlayingForId(participantId);
      showToast(`🔊 ${targetLang.flag} ${targetLang.label}: "${cached}"`);
      setTimeout(() => setPlayingForId(null), 4000);
      return;
    }

    // Show translating spinner
    setTranslatingForId(participantId);
    showToast(`⏳ Translating to ${targetLang.label}…`);

    try {
      const translated = await translateText(transcript, mySpokenLang, targetLangCode);

      // Cache it
      setTranslationCache((prev) => ({ ...prev, [cacheKey]: translated }));
      setTranslatingForId(null);

      // Speak it
      speakText(translated, targetLang.bcp47);
      setPlayingForId(participantId);
      showToast(`🔊 ${targetLang.flag} ${targetLang.label}: "${translated}"`);
      setTimeout(() => setPlayingForId(null), 5000);
    } catch {
      setTranslatingForId(null);
      showToast("⚠️ Translation failed. Check your internet connection.");
    }
  }, [transcript, hearLangs, translating, translationCache, mySpokenLang, showToast]);

  const handleHearLangChange = useCallback((participantId: string, code: string) => {
    setHearLangs((prev) => ({ ...prev, [participantId]: code }));
    // Clear cache for this participant so next click re-translates
    setTranslationCache((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => { if (k.startsWith(`${participantId}::`)) delete next[k]; });
      return next;
    });
    const name = participantId === "you" ? "You" : (PARTICIPANTS.find((p) => p.id === participantId)?.name.split(" ")[0] ?? "");
    showToast(`${getLang(code).flag} ${name} → hear in ${getLang(code).label}`);
  }, [showToast]);

  const handleEnd = () => {
    stopMic(); stopListening();
    window.speechSynthesis?.cancel();
    setEnded(true);
    setTimeout(() => router.push("/"), 1500);
  };

  const activeSpeaker =
    activeSpeakerId === "you"
      ? { id: "you", name: "You", initials: "ME", color: "#3b82f6", role: "You", speaksLang: mySpokenLang }
      : (PARTICIPANTS.find((p) => p.id === activeSpeakerId) ?? PARTICIPANTS[0]);

  const activeHearLang   = hearLangs[activeSpeaker.id] ?? "en";
  const activeHearInfo   = getLang(activeHearLang);
  const myLangInfo       = getLang(mySpokenLang);

  // ── Ended screen ──
  if (ended) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="glass rounded-2xl px-10 py-8 text-center animate-fade-up opacity-0" style={{ animationDelay: "0ms" }}>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M3 12c0-5 4-9 9-9s9 4 9 9" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
              <path d="M1 14l2-2 2 2M19 14l2-2 2 2" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-2xl font-semibold text-white">Meeting Ended</p>
          <p className="mt-2 text-sm text-gray-500">Returning to home…</p>
        </div>
      </div>
    );
  }

  // ── Render ──
  return (
    <>
      <NavBar links={[{ label: "Invite", href: "/invite" }]} />

      <main className="flex min-h-screen flex-col pt-14">

        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-white/5 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-white">Meeting Room</span>
            <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-xs text-brand-400">{ROOM_ID}</span>
          </div>
          <button
            onClick={() => setTranslating((v) => !v)}
            className={[
              "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all duration-200",
              translating
                ? "bg-brand-500/20 text-brand-400 ring-1 ring-brand-500/40"
                : "glass-card text-gray-500 hover:text-gray-300",
            ].join(" ")}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${translating ? "bg-brand-400 animate-pulse" : "bg-gray-600"}`} />
            AI Translation {translating ? "ON" : "OFF"}
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 gap-3 p-3 sm:p-4" style={{ minHeight: 0 }}>

          {/* ── Left sidebar ── */}
          <div className="flex w-36 flex-shrink-0 flex-col gap-3 overflow-y-auto sm:w-44 lg:w-52">

            {/* "You" tile — top, special */}
            <div
              className={[
                "relative w-full overflow-visible rounded-2xl transition-all duration-200 cursor-pointer",
                activeSpeakerId === "you" ? "ring-2 ring-brand-400" : "hover:ring-1 hover:ring-white/20",
              ].join(" ")}
              onClick={() => setActiveSpeakerId("you")}
            >
              <div
                className="relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl"
                style={{ background: "linear-gradient(135deg, #3b82f655 0%, #3b82f622 100%)" }}
              >
                {/* Language badge top-left */}
                <div className="absolute left-1.5 top-1.5 z-10 rounded-md bg-black/50 px-1 py-0.5">
                  <span className="text-[10px] leading-none">{myLangInfo.flag}</span>
                </div>

                {/* Mic waveform inside tile when listening */}
                {isListening && (
                  <div className="absolute right-1.5 top-1.5 z-10 flex items-end gap-0.5 h-4">
                    {[0.5, 0.9, 1, 0.9, 0.5].map((s, i) => (
                      <div key={i} className="w-0.5 rounded-full bg-green-400 animate-pulse"
                        style={{ height: `${Math.max(3, micLevel * s * 0.15)}px`, animationDelay: `${i * 80}ms` }} />
                    ))}
                  </div>
                )}

                <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white bg-brand-500">
                  ME
                </div>
                <p className="relative z-10 mt-1 text-xs font-medium text-white">You</p>

                {/* Language picker inline */}
                <div className="relative z-10 mt-2 flex items-center gap-1.5 px-2"
                  onClick={(e) => e.stopPropagation()}>
                  <span className="text-[9px] text-gray-500">speak in</span>
                  <MiniLangDropdown
                    selected={mySpokenLang}
                    onChange={(code) => {
                      setMySpokenLang(code);
                      setTranscript("");
                      setTranslationCache({});
                      showToast(`${getLang(code).flag} You → speaking in ${getLang(code).label}`);
                    }}
                    onStopPropagation={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
              <div className="flex items-center justify-center gap-1 py-0.5 text-[9px] text-gray-600">
                <span>speaking in</span>
                <span className="text-xs">{myLangInfo.flag}</span>
                <span className="font-medium text-gray-500">{myLangInfo.label}</span>
              </div>
            </div>

            {/* Participant tiles */}
            {PARTICIPANTS.map((p) => (
              <SmallTile
                key={p.id}
                participant={p}
                isActive={activeSpeakerId === p.id}
                hearLang={hearLangs[p.id] ?? "en"}
                onHearLangChange={handleHearLangChange}
                onClick={() => handleTileClick(p.id)}
                isPlaying={playingForId === p.id || translatingForId === p.id}
              />
            ))}
          </div>

          {/* ── Main speaker panel ── */}
          <div
            className="relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-3xl"
            style={{
              background: `linear-gradient(135deg, ${activeSpeaker.color}33 0%, #0d0d14 60%)`,
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            {/* LIVE badge */}
            <div className="absolute left-4 top-4 z-20 flex items-center gap-1.5 rounded-lg bg-red-500 px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              <span className="text-xs font-bold tracking-widest text-white">LIVE</span>
            </div>

            {/* Top-right language info + selector */}
            <div className="absolute right-4 top-4 z-20 flex flex-col items-end gap-2">
              {activeSpeakerId === "you" ? (
                <>
                  <div className="flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-xs backdrop-blur-sm">
                    <span className="text-gray-400 text-[10px]">speaking in</span>
                    <span className="text-base">{myLangInfo.flag}</span>
                    <span className="font-medium text-white">{myLangInfo.label}</span>
                  </div>
                  <MainLangSelector
                    selected={mySpokenLang}
                    onChange={(code) => {
                      setMySpokenLang(code);
                      setTranscript("");
                      setTranslationCache({});
                      showToast(`${getLang(code).flag} Now speaking in ${getLang(code).label}`);
                    }}
                    label="I am speaking in"
                  />
                </>
              ) : (
                <>
                  {translating && (
                    <div className="flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-xs backdrop-blur-sm">
                      <span className="text-gray-400 text-[10px]">hears in</span>
                      <span className="text-base">{activeHearInfo.flag}</span>
                      <span className="font-medium text-white">{activeHearInfo.label}</span>
                    </div>
                  )}
                  <MainLangSelector
                    selected={activeHearLang}
                    onChange={(code) => handleHearLangChange(activeSpeaker.id, code)}
                    label="Translate this person's speech to"
                  />
                </>
              )}
            </div>

            {/* Mic waveform bars */}
            {isListening && (
              <div className="absolute right-4 top-28 z-10 flex items-end gap-0.5 h-6">
                {[0.4, 0.7, 1, 0.7, 0.4].map((scale, i) => (
                  <div key={i} className="w-1 rounded-full bg-green-400 transition-all duration-75"
                    style={{ height: `${Math.max(4, micLevel * scale * 0.24)}px` }} />
                ))}
              </div>
            )}

            {/* Avatar + name */}
            <div className="flex flex-col items-center gap-4">
              <div
                className={[
                  "flex h-28 w-28 items-center justify-center rounded-full text-3xl font-black text-white ring-4 transition-all duration-200",
                  isListening
                    ? "ring-green-400 shadow-lg shadow-green-500/30"
                    : playingForId === activeSpeakerId
                      ? "ring-green-400 shadow-lg shadow-green-500/20"
                      : !muted && activeSpeakerId === "you" && micLevel > 10
                        ? "ring-brand-400 shadow-lg shadow-brand-500/30"
                        : "ring-white/10",
                ].join(" ")}
                style={{ backgroundColor: activeSpeaker.color + "55" }}
              >
                {activeSpeaker.initials}
              </div>
              <div className="text-center">
                <p className="text-xl font-semibold text-white">{activeSpeaker.name}</p>
                <p className="text-sm text-gray-500">{activeSpeaker.role}</p>
                <p className="mt-1 text-xs text-gray-600">
                  {activeSpeakerId === "you"
                    ? `speaking in ${myLangInfo.flag} ${myLangInfo.label}`
                    : `speaks ${getLang(activeSpeaker.speaksLang).flag} ${getLang(activeSpeaker.speaksLang).label}`}
                </p>
              </div>

              {/* Mic level bar */}
              {activeSpeakerId === "you" && (
                <div className="w-32 overflow-hidden rounded-full bg-white/10 h-1.5">
                  <div
                    className={[
                      "h-full rounded-full transition-all duration-75",
                      isListening ? "bg-green-400" : "bg-brand-400",
                    ].join(" ")}
                    style={{ width: `${micLevel}%` }}
                  />
                </div>
              )}
            </div>

            {/* ── Transcript + translation display ── */}
            {translating && (
              <div className="absolute bottom-24 left-4 right-4 space-y-2">
                {/* What you said */}
                {transcript && (
                  <div className="rounded-xl bg-black/50 px-4 py-2.5 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base">{myLangInfo.flag}</span>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">
                        You said · {isListening ? "listening…" : myLangInfo.label}
                      </p>
                      {isListening && <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />}
                    </div>
                    <p className="text-sm text-white">"{transcript}"</p>
                  </div>
                )}

                {/* Translating spinner */}
                {translatingForId && (
                  <div className="rounded-xl bg-white/5 px-4 py-2.5 text-center backdrop-blur-sm ring-1 ring-white/10">
                    <div className="flex items-center justify-center gap-2">
                      <span className="h-3 w-3 animate-spin rounded-full border-2 border-brand-400 border-t-transparent" />
                      <p className="text-xs text-gray-400">
                        Translating to {getLang(hearLangs[translatingForId] ?? "en").label}…
                      </p>
                    </div>
                  </div>
                )}

                {/* Playing translation */}
                {playingForId && translationCache[`${playingForId}::${hearLangs[playingForId] ?? "en"}`] && (
                  <div className="rounded-xl bg-brand-500/15 px-4 py-2.5 backdrop-blur-sm ring-1 ring-brand-500/30">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base">{getLang(hearLangs[playingForId] ?? "en").flag}</span>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-400">
                        {PARTICIPANTS.find((p) => p.id === playingForId)?.name.split(" ")[0]} hears · {getLang(hearLangs[playingForId] ?? "en").label}
                      </p>
                      <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                    </div>
                    <p className="text-sm text-brand-200">
                      "{translationCache[`${playingForId}::${hearLangs[playingForId] ?? "en"}`]}"
                    </p>
                  </div>
                )}

                {/* Hint when transcript ready but no tile tapped */}
                {transcript && !isListening && !playingForId && !translatingForId && (
                  <div className="rounded-xl bg-black/30 px-4 py-2 text-center backdrop-blur-sm">
                    <p className="text-xs text-gray-600">
                      ← Tap any participant tile to translate &amp; play in their language
                    </p>
                  </div>
                )}

                {/* Hint: no transcript yet */}
                {!transcript && !isListening && (
                  <div className="rounded-xl bg-black/30 px-4 py-2 text-center backdrop-blur-sm">
                    <p className="text-xs text-gray-600">
                      Select your speaking language above, then press <span className="text-brand-400 font-semibold">🎤</span> and speak
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Toast */}
            {toast && (
              <div key={toast}
                className="absolute left-1/2 top-5 z-40 -translate-x-1/2 animate-fade-in opacity-0 rounded-full bg-brand-600 px-4 py-1.5 shadow-lg max-w-xs"
                style={{ animationDelay: "0ms" }}>
                <p className="text-xs font-medium text-white text-center">{toast}</p>
              </div>
            )}

            {/* Controls */}
            <div className="absolute bottom-5 flex items-center gap-3">
              {/* Camera */}
              <button onClick={() => setVideoOff((v) => !v)}
                aria-label={videoOff ? "Turn camera on" : "Turn camera off"}
                className={[
                  "flex h-12 w-12 items-center justify-center rounded-full transition-all duration-150",
                  videoOff ? "bg-red-500/30 text-red-400 ring-1 ring-red-500/50" : "bg-black/50 text-white hover:bg-black/70",
                ].join(" ")}
              >
                {videoOff ? (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M3 3l14 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M5 6H4a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h9M8 6h7a1 1 0 0 1 1 1v5M13 9l3-2v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <rect x="2" y="6" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M14 9l4-2v6l-4-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>

              {/* 🎤 Speak button — hold to listen */}
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={muted}
                aria-label={isListening ? "Stop speaking" : "Start speaking"}
                className={[
                  "flex h-16 w-16 items-center justify-center rounded-full transition-all duration-150",
                  isListening
                    ? "bg-green-500 text-white ring-4 ring-green-400/50 shadow-xl shadow-green-500/40"
                    : muted
                      ? "bg-gray-800 text-gray-600 cursor-not-allowed"
                      : "bg-brand-600 text-white hover:bg-brand-500 ring-2 ring-brand-400/40 shadow-lg shadow-brand-500/20",
                ].join(" ")}
              >
                {isListening ? (
                  <span className="relative flex h-7 w-7 items-center justify-center">
                    <span className="absolute inset-0 rounded-full bg-green-300 opacity-40 animate-ping" />
                    <svg width="24" height="24" viewBox="0 0 20 20" fill="none">
                      <path d="M10 4a3 3 0 0 1 3 3v3a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z" stroke="white" strokeWidth="1.5" />
                      <path d="M6 10a4 4 0 0 0 8 0M10 14v2M8 16h4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </span>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 20 20" fill="none">
                    <path d="M10 4a3 3 0 0 1 3 3v3a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z" stroke="white" strokeWidth="1.5" />
                    <path d="M6 10a4 4 0 0 0 8 0M10 14v2M8 16h4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )}
              </button>

              {/* Mute */}
              <button onClick={handleMuteToggle}
                aria-label={muted ? "Unmute" : "Mute"}
                className={[
                  "flex h-12 w-12 items-center justify-center rounded-full transition-all duration-150",
                  muted ? "bg-red-500/30 text-red-400 ring-2 ring-red-500/50" : "bg-black/50 text-white hover:bg-black/70",
                  !muted && micLevel > 10 ? "ring-2 ring-brand-400" : "",
                ].join(" ")}
              >
                {muted ? (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M3 3l14 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <path d="M10 4a3 3 0 0 1 3 3v1M7.27 7.27A3 3 0 0 0 7 8v2a3 3 0 0 0 5.73 1.27M10 14v2M8 16h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 4a3 3 0 0 1 3 3v3a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M6 10a4 4 0 0 0 8 0M10 14v2M8 16h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )}
              </button>

              {/* End call */}
              <button onClick={handleEnd} aria-label="End call"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 transition-all duration-150">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M3 12c0-5 4-9 9-9s9 4 9 9" stroke="white" strokeWidth="2" strokeLinecap="round" />
                  <path d="M1 14l2-2 2 2M19 14l2-2 2 2" stroke="white" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Bottom hint label */}
            <div className="absolute bottom-1 text-[10px] text-gray-700">
              {isListening ? "🟢 Listening… click 🎤 to stop" : "Click 🎤 to speak · tap participant to translate"}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
