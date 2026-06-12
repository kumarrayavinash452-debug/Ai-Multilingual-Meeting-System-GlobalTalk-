"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { NavBar } from "@/components/ui/NavBar";

// ─────────────────────────────────────────────────────────────────────────────
// Language data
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
// Demo translation table
// Phrase → { langCode → translated text }
// ─────────────────────────────────────────────────────────────────────────────
type PhraseMap = Record<string, string>;
const DEMO_TRANSLATIONS: Record<string, PhraseMap> = {
  "hello how are you": {
    es: "Hola, ¿cómo estás?",
    fr: "Bonjour, comment allez-vous?",
    de: "Hallo, wie geht es Ihnen?",
    zh: "你好，你好吗？",
    ja: "こんにちは、お元気ですか？",
    ar: "مرحباً، كيف حالك؟",
    pt: "Olá, como vai você?",
    hi: "नमस्ते, आप कैसे हैं?",
    ru: "Привет, как дела?",
    ur: "ہیلو، آپ کیسے ہیں؟",
    tr: "Merhaba, nasılsınız?",
    it: "Ciao, come stai?",
    ko: "안녕하세요, 어떻게 지내세요?",
  },
  "good morning": {
    es: "Buenos días",
    fr: "Bonjour",
    de: "Guten Morgen",
    zh: "早上好",
    ja: "おはようございます",
    ar: "صباح الخير",
    pt: "Bom dia",
    hi: "सुप्रभात",
    ru: "Доброе утро",
    ur: "صبح بخیر",
    tr: "Günaydın",
    it: "Buongiorno",
    ko: "좋은 아침이에요",
  },
  "thank you": {
    es: "Gracias",
    fr: "Merci",
    de: "Danke schön",
    zh: "谢谢",
    ja: "ありがとうございます",
    ar: "شكراً لك",
    pt: "Obrigado",
    hi: "धन्यवाद",
    ru: "Спасибо",
    ur: "شکریہ",
    tr: "Teşekkür ederim",
    it: "Grazie mille",
    ko: "감사합니다",
  },
  "how are you": {
    es: "¿Cómo estás?",
    fr: "Comment allez-vous?",
    de: "Wie geht es Ihnen?",
    zh: "你好吗？",
    ja: "お元気ですか？",
    ar: "كيف حالك؟",
    pt: "Como vai você?",
    hi: "आप कैसे हैं?",
    ru: "Как дела?",
    ur: "آپ کیسے ہیں؟",
    tr: "Nasılsınız?",
    it: "Come stai?",
    ko: "어떻게 지내세요?",
  },
  "welcome to the meeting": {
    es: "Bienvenido a la reunión",
    fr: "Bienvenue à la réunion",
    de: "Willkommen zum Meeting",
    zh: "欢迎参加会议",
    ja: "会議へようこそ",
    ar: "مرحباً بك في الاجتماع",
    pt: "Bem-vindo à reunião",
    hi: "बैठक में आपका स्वागत है",
    ru: "Добро пожаловать на встречу",
    ur: "میٹنگ میں خوش آمدید",
    tr: "Toplantıya hoş geldiniz",
    it: "Benvenuto alla riunione",
    ko: "회의에 오신 것을 환영합니다",
  },
  "let us start": {
    es: "Empecemos",
    fr: "Commençons",
    de: "Fangen wir an",
    zh: "我们开始吧",
    ja: "始めましょう",
    ar: "لنبدأ",
    pt: "Vamos começar",
    hi: "चलिए शुरू करते हैं",
    ru: "Давайте начнём",
    ur: "چلیں شروع کرتے ہیں",
    tr: "Başlayalım",
    it: "Cominciamo",
    ko: "시작해 봅시다",
  },
  "yes": {
    es: "Sí", fr: "Oui", de: "Ja", zh: "是的", ja: "はい",
    ar: "نعم", pt: "Sim", hi: "हाँ", ru: "Да", ur: "جی ہاں", tr: "Evet", it: "Sì", ko: "네",
  },
  "no": {
    es: "No", fr: "Non", de: "Nein", zh: "不", ja: "いいえ",
    ar: "لا", pt: "Não", hi: "नहीं", ru: "Нет", ur: "نہیں", tr: "Hayır", it: "No", ko: "아니요",
  },
  "hello": {
    es: "Hola", fr: "Bonjour", de: "Hallo", zh: "你好", ja: "こんにちは",
    ar: "مرحبا", pt: "Olá", hi: "नमस्ते", ru: "Привет", ur: "ہیلو", tr: "Merhaba", it: "Ciao", ko: "안녕하세요",
  },
  "goodbye": {
    es: "Adiós", fr: "Au revoir", de: "Auf Wiedersehen", zh: "再见", ja: "さようなら",
    ar: "وداعاً", pt: "Tchau", hi: "अलविदा", ru: "До свидания", ur: "الوداع", tr: "Güle güle", it: "Arrivederci", ko: "안녕히 가세요",
  },
};

/** Normalise a transcript to match demo keys */
function normaliseText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Find the best matching demo phrase or return a fallback string */
function translateDemo(text: string, targetLang: string): string | null {
  if (targetLang === "en") return text; // no translation needed
  const norm = normaliseText(text);
  // Exact match
  if (DEMO_TRANSLATIONS[norm]?.[targetLang]) {
    return DEMO_TRANSLATIONS[norm][targetLang];
  }
  // Partial match — find a demo key that is contained in the spoken text
  for (const [key, map] of Object.entries(DEMO_TRANSLATIONS)) {
    if (norm.includes(key) && map[targetLang]) {
      return map[targetLang];
    }
  }
  return null; // no match — caller handles fallback
}

/** Speak text using the browser's SpeechSynthesis in the given BCP-47 locale */
function speakText(text: string, bcp47: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = bcp47;
  // Try to pick a voice that matches the language
  const voices = window.speechSynthesis.getVoices();
  const match =
    voices.find((v) => v.lang === bcp47) ??
    voices.find((v) => v.lang.startsWith(bcp47.split("-")[0]));
  if (match) utt.voice = match;
  utt.rate = 0.95;
  utt.pitch = 1;
  window.speechSynthesis.speak(utt);
}

// ─────────────────────────────────────────────────────────────────────────────
// Types & data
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
// MiniLangDropdown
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
          className="absolute bottom-full left-0 mb-1 w-40 overflow-hidden rounded-xl glass shadow-xl shadow-black/60 animate-fade-in opacity-0"
          style={{ animationDelay: "0ms", zIndex: 9999 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="border-b border-white/5 px-3 py-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">Hear in</p>
          </div>
          <div className="max-h-48 overflow-y-auto py-0.5">
            {LANGUAGES.map((lang) => (
              <button key={lang.code}
                onClick={(e) => { e.stopPropagation(); onChange(lang.code); setOpen(false); }}
                className={[
                  "flex w-full items-center gap-2 px-3 py-2 text-xs transition-colors duration-100",
                  lang.code === selected ? "bg-brand-500/25 text-brand-300" : "text-gray-300 hover:bg-white/10 hover:text-white",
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
  participant, isActive, hearLang, onHearLangChange, onClick,
}: {
  participant: RoomParticipant;
  isActive: boolean;
  hearLang: string;
  onHearLangChange: (id: string, code: string) => void;
  onClick: () => void;
}) {
  const speaksInfo = getLang(participant.speaksLang ?? "en");
  const hearInfo   = getLang(hearLang);

  return (
    <div
      className={[
        "relative w-full overflow-visible rounded-2xl transition-all duration-200 cursor-pointer",
        isActive ? "ring-2 ring-brand-400" : "hover:ring-1 hover:ring-white/20",
      ].join(" ")}
      onClick={onClick}
    >
      <div
        className="relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-2xl"
        style={{ background: `linear-gradient(135deg, ${participant.color}55 0%, ${participant.color}22 100%)` }}
      >
        {/* Speaks flag — top-left */}
        <div className="absolute left-1.5 top-1.5 z-10 rounded-md bg-black/50 px-1 py-0.5"
          title={`Speaks: ${speaksInfo.label}`}>
          <span className="text-[10px] leading-none">{speaksInfo.flag}</span>
        </div>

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

      {/* Hear-in label below tile */}
      <div className="flex items-center justify-center gap-1 py-0.5">
        <span className="text-[9px] text-gray-600">hear in</span>
        <span className="text-xs leading-none">{hearInfo.flag}</span>
        <span className="text-[9px] font-medium text-gray-500">{hearInfo.label}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MainLangSelector
// ─────────────────────────────────────────────────────────────────────────────
function MainLangSelector({ selected, onChange }: { selected: string; onChange: (code: string) => void }) {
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
        aria-label={`Hear in: ${current.label}`}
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
        <div className="absolute right-0 top-full mt-2 w-48 overflow-hidden rounded-2xl glass shadow-xl shadow-black/40 animate-fade-in opacity-0"
          style={{ animationDelay: "0ms" }}>
          <div className="border-b border-white/5 px-4 py-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">Hear this speaker in</p>
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            {LANGUAGES.map((lang) => (
              <button key={lang.code}
                onClick={() => { onChange(lang.code); setOpen(false); }}
                className={[
                  "flex w-full items-center gap-3 px-4 py-2.5 text-sm transition-colors duration-100",
                  lang.code === selected ? "bg-brand-500/20 text-brand-300" : "text-gray-300 hover:bg-white/10 hover:text-white",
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
// SpeechRecognition type shim
// ─────────────────────────────────────────────────────────────────────────────
declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Meeting Page
// ─────────────────────────────────────────────────────────────────────────────
export default function MeetingPage() {
  const router = useRouter();

  const [muted, setMuted]                     = useState(false);
  const [videoOff, setVideoOff]               = useState(false);
  const [translating, setTranslating]         = useState(true);
  const [activeSpeakerId, setActiveSpeakerId] = useState<string>("you");
  const [ended, setEnded]                     = useState(false);
  const [micLevel, setMicLevel]               = useState(0);
  const [hearLangs, setHearLangs]             = useState<Record<string, string>>(buildDefaultLangMap);
  const [toast, setToast]                     = useState<{ msg: string } | null>(null);

  // Speech recognition state
  const [isListening, setIsListening]         = useState(false);
  const [transcript, setTranscript]           = useState("");          // last spoken text
  const [translatedText, setTranslatedText]   = useState("");          // translated version shown in panel
  const [speakingFor, setSpeakingFor]         = useState<string | null>(null); // participantId being spoken to

  // Refs
  const streamRef    = useRef<MediaStream | null>(null);
  const analyserRef  = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number>(0);
  const audioCtxRef  = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const toastTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Microphone audio meter ──
  const startMic = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      streamRef.current = stream;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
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
    } catch { console.warn("[MeetingPage] Mic access denied."); }
  }, []);

  const stopMic = useCallback(() => {
    cancelAnimationFrame(animFrameRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close();
    streamRef.current = null;
    analyserRef.current = null;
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

  // ── Speech Recognition ──
  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SR) {
      showToast("Speech recognition not supported in this browser. Try Chrome.");
      return;
    }
    const rec = new SR();
    recognitionRef.current = rec;
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;

    rec.onstart = () => setIsListening(true);
    rec.onend   = () => setIsListening(false);

    rec.onresult = (e: SpeechRecognitionEvent) => {
      let final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
      }
      if (final.trim()) {
        setTranscript(final.trim());
        console.log("[Speech] Recognised:", final.trim());
      }
    };

    rec.onerror = (e: SpeechRecognitionErrorEvent) => {
      console.warn("[Speech] Error:", e.error);
      setIsListening(false);
    };

    rec.start();
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  // ── Handle tile click: play translation for that participant ──
  const handleTileClick = useCallback((participantId: string) => {
    setActiveSpeakerId(participantId);

    if (!transcript || participantId === "you" || !translating) return;

    const targetLangCode = hearLangs[participantId] ?? "en";
    if (targetLangCode === "en") {
      // Same language — just play original
      speakText(transcript, "en-US");
      setTranslatedText(transcript);
      setSpeakingFor(participantId);
      showToast(`🔊 Playing in English`);
      setTimeout(() => setSpeakingFor(null), 3000);
      return;
    }

    const translated = translateDemo(transcript, targetLangCode);
    const targetLang = getLang(targetLangCode);

    if (translated) {
      setTranslatedText(translated);
      setSpeakingFor(participantId);
      speakText(translated, targetLang.bcp47);
      showToast(`🔊 ${targetLang.flag} Playing "${translated}" in ${targetLang.label}`);
      setTimeout(() => setSpeakingFor(null), 4000);
    } else {
      // Fallback: speak the original text in the target voice
      const fallback = transcript;
      setTranslatedText(`[${targetLang.label}] ${fallback}`);
      setSpeakingFor(participantId);
      speakText(fallback, targetLang.bcp47);
      showToast(`${targetLang.flag} No demo translation — playing original in ${targetLang.label} voice`);
      setTimeout(() => setSpeakingFor(null), 4000);
    }
  }, [transcript, hearLangs, translating]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ msg });
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  };

  const handleHearLangChange = useCallback((participantId: string, code: string) => {
    setHearLangs((prev) => ({ ...prev, [participantId]: code }));
    const name = participantId === "you" ? "You" : (PARTICIPANTS.find((p) => p.id === participantId)?.name.split(" ")[0] ?? "");
    const info = getLang(code);
    console.log(`[Meeting] ${name} → hear in ${info.label}`);
    showToast(`${info.flag} ${name} → hear in ${info.label}`);
  }, []);

  const handleEnd = () => {
    stopMic();
    stopListening();
    window.speechSynthesis?.cancel();
    setEnded(true);
    setTimeout(() => router.push("/"), 1500);
  };

  const activeSpeaker =
    activeSpeakerId === "you"
      ? { id: "you", name: "You", initials: "ME", color: "#3b82f6", role: "You", speaksLang: "en" }
      : (PARTICIPANTS.find((p) => p.id === activeSpeakerId) ?? PARTICIPANTS[0]);

  const activeHearLang   = hearLangs[activeSpeaker.id] ?? "en";
  const activeHearInfo   = getLang(activeHearLang);
  const activeSpeaksInfo = getLang(activeSpeaker.speaksLang ?? "en");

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
              translating ? "bg-brand-500/20 text-brand-400 ring-1 ring-brand-500/40" : "glass-card text-gray-500 hover:text-gray-300",
            ].join(" ")}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${translating ? "bg-brand-400 animate-pulse" : "bg-gray-600"}`} />
            AI Translation {translating ? "ON" : "OFF"}
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-1 gap-3 p-3 sm:p-4" style={{ minHeight: 0 }}>

          {/* Sidebar */}
          <div className="flex w-36 flex-shrink-0 flex-col gap-3 overflow-y-auto sm:w-44 lg:w-52">
            <SmallTile
              participant={{ id: "you", name: "You", initials: "ME", color: "#3b82f6", role: "You", speaksLang: "en" }}
              isActive={activeSpeakerId === "you"}
              hearLang={hearLangs["you"] ?? "en"}
              onHearLangChange={handleHearLangChange}
              onClick={() => handleTileClick("you")}
            />
            {PARTICIPANTS.map((p) => (
              <SmallTile
                key={p.id}
                participant={p}
                isActive={activeSpeakerId === p.id}
                hearLang={hearLangs[p.id] ?? "en"}
                onHearLangChange={handleHearLangChange}
                onClick={() => handleTileClick(p.id)}
              />
            ))}
          </div>

          {/* Main panel */}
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

            {/* Language selector — top-right */}
            <div className="absolute right-4 top-4 z-20 flex flex-col items-end gap-2">
              {translating && (
                <div className="flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 text-xs text-gray-400 backdrop-blur-sm">
                  <span className="text-[10px]">speaks</span>
                  <span className="text-sm">{activeSpeaksInfo.flag}</span>
                  <span className="text-gray-600">→</span>
                  <span className="text-sm">{activeHearInfo.flag}</span>
                  <span className="font-medium text-white">{activeHearInfo.label}</span>
                </div>
              )}
              <MainLangSelector
                selected={activeHearLang}
                onChange={(code) => handleHearLangChange(activeSpeaker.id, code)}
              />
            </div>

            {/* Mic waveform */}
            {!muted && activeSpeakerId === "you" && micLevel > 5 && (
              <div className="absolute right-4 top-28 z-10 flex items-end gap-0.5 h-5">
                {[0.4, 0.7, 1, 0.7, 0.4].map((scale, i) => (
                  <div key={i} className="w-1 rounded-full bg-brand-400 transition-all duration-75"
                    style={{ height: `${Math.max(3, micLevel * scale * 0.22)}px` }} />
                ))}
              </div>
            )}

            {/* Avatar + name */}
            <div className="flex flex-col items-center gap-4">
              <div
                className={[
                  "flex h-28 w-28 items-center justify-center rounded-full text-3xl font-black text-white",
                  "ring-4 transition-all duration-200",
                  speakingFor === activeSpeakerId
                    ? "ring-green-400 shadow-lg shadow-green-500/30"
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
                  speaks {activeSpeaksInfo.flag} {activeSpeaksInfo.label}
                </p>
              </div>

              {/* Mic level bar */}
              {!muted && activeSpeakerId === "you" && (
                <div className="w-32 overflow-hidden rounded-full bg-white/10 h-1.5">
                  <div className="h-full rounded-full bg-brand-400 transition-all duration-75" style={{ width: `${micLevel}%` }} />
                </div>
              )}
            </div>

            {/* ── Transcript + translation display ── */}
            {(transcript || translatedText) && translating && (
              <div className="absolute bottom-24 left-4 right-4 space-y-2">
                {/* What you said */}
                {transcript && (
                  <div className="rounded-xl bg-black/50 px-4 py-2.5 text-center backdrop-blur-sm">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-600 mb-0.5">You said</p>
                    <p className="text-sm text-white">"{transcript}"</p>
                  </div>
                )}
                {/* Translation */}
                {translatedText && speakingFor && speakingFor !== "you" && (
                  <div className="rounded-xl bg-brand-500/15 px-4 py-2.5 text-center backdrop-blur-sm ring-1 ring-brand-500/30">
                    <div className="flex items-center justify-center gap-1.5 mb-0.5">
                      <span className="text-base">{getLang(hearLangs[speakingFor] ?? "en").flag}</span>
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-brand-400">
                        Playing in {getLang(hearLangs[speakingFor] ?? "en").label}
                      </p>
                      <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                    </div>
                    <p className="text-sm text-brand-200">"{translatedText}"</p>
                  </div>
                )}
                {/* Instruction when transcript exists but no tile clicked yet */}
                {transcript && !speakingFor && (
                  <div className="rounded-xl bg-black/40 px-4 py-2 text-center backdrop-blur-sm">
                    <p className="text-xs text-gray-500">
                      ← Click a participant tile to play the translation in their language
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* No transcript yet — show hint */}
            {!transcript && translating && activeSpeakerId === "you" && (
              <div className="absolute bottom-24 left-4 right-4 rounded-xl bg-black/30 px-4 py-2.5 text-center backdrop-blur-sm">
                <p className="text-xs text-gray-600">
                  Press <span className="text-brand-400 font-semibold">🎤 Speak</span> then say something,
                  then click a participant tile to hear the translation
                </p>
              </div>
            )}

            {/* Toast */}
            {toast && (
              <div key={toast.msg}
                className="absolute left-1/2 top-5 z-40 -translate-x-1/2 animate-fade-in opacity-0 rounded-full bg-brand-600 px-4 py-1.5 shadow-lg"
                style={{ animationDelay: "0ms" }}>
                <p className="whitespace-nowrap text-xs font-medium text-white">{toast.msg}</p>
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

              {/* 🎤 Speak / listening button */}
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={muted}
                aria-label={isListening ? "Stop speaking" : "Start speaking"}
                className={[
                  "flex h-14 w-14 items-center justify-center rounded-full transition-all duration-150",
                  isListening
                    ? "bg-green-500 text-white ring-4 ring-green-400/50 shadow-lg shadow-green-500/30"
                    : muted
                      ? "bg-gray-800 text-gray-600 cursor-not-allowed"
                      : "bg-brand-600 text-white hover:bg-brand-700 ring-2 ring-brand-500/30",
                ].join(" ")}
              >
                {isListening ? (
                  /* Animated mic while listening */
                  <span className="relative flex h-6 w-6 items-center justify-center">
                    <span className="absolute inset-0 rounded-full bg-green-400 opacity-30 animate-ping" />
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                      <path d="M10 4a3 3 0 0 1 3 3v3a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z" stroke="white" strokeWidth="1.5" />
                      <path d="M6 10a4 4 0 0 0 8 0M10 14v2M8 16h4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </span>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 20 20" fill="none">
                    <path d="M10 4a3 3 0 0 1 3 3v3a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z" stroke="white" strokeWidth="1.5" />
                    <path d="M6 10a4 4 0 0 0 8 0M10 14v2M8 16h4" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )}
              </button>

              {/* Mute toggle */}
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

            {/* Speak button label */}
            <div className="absolute bottom-1 flex items-center gap-1">
              <span className="text-[10px] text-gray-700">
                {isListening ? "listening… click to stop" : "click 🎤 to speak"}
              </span>
            </div>

          </div>
        </div>
      </main>
    </>
  );
}
