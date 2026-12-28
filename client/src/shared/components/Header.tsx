import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  CircleUserRound,
  LogOut,
  Mic,
  AudioLines,
  ChevronDown,
  X,
  Search,
  Loader2,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/app/store";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { logoutAll, logoutUser } from "@/features/auth/state/authAction";

const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/);

type SpeechResult = {
  readonly isFinal: boolean;
  readonly [index: number]: {
    readonly transcript: string;
  };
};

type SpeechEvent = {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechResult>;
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const getSpeechRecognition = () => {
  const browser = window as typeof window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };

  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition ?? null;
};

const Header = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const isLoading = useSelector((state: RootState) => state.auth.isLoading);

  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const submitSearch = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setListening(false);
    setQuery(trimmed);
    navigate(`/explore?q=${encodeURIComponent(trimmed)}`);
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const startVoiceSearch = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const SpeechRecognition = getSpeechRecognition();

    if (!SpeechRecognition) {
      setVoiceError(
        "Voice search is not supported in this browser. Try Chrome.",
      );
      return;
    }

    setVoiceError("");
    setTranscript("");

    try {
      const recognition = new SpeechRecognition();

      recognition.lang = navigator.language || "en-US";
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        let text = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          text += event.results[i][0].transcript;
        }

        setTranscript(text);

        const lastResult = event.results[event.results.length - 1];

        if (lastResult?.isFinal) {
          submitSearch(text);
        }
      };

      recognition.onerror = (event) => {
        setListening(false);
        recognitionRef.current = null;

        if (event.error === "not-allowed") {
          setVoiceError("Please allow microphone access.");
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setVoiceError("Voice search failed. Please try again.");
        }
      };

      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      recognitionRef.current = null;
      setVoiceError("Unable to start microphone.");
    }
  };

  const logout = async (everywhere: boolean) => {
    try {
      await dispatch(everywhere ? logoutAll() : logoutUser()).unwrap();

      setMenuOpen(false);
    } catch {
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-white/90 backdrop-blur-2xl">
      <div className="flex h-19 items-center gap-3 px-3 sm:gap-5 sm:px-6 lg:px-8">
        {/* Search bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch(query);
          }}
          className={`group relative flex h-12 min-w-0 flex-1 items-center rounded-2xl border bg-[#f7f7f7] px-3 transition-all duration-300 sm:h-12.5 sm:px-4 ${
            listening
              ? "border-accent bg-accent-soft/50 shadow-lg shadow-red-100 ring-4 ring-accent/10"
              : "border-transparent hover:border-border focus-within:border-accent focus-within:bg-white focus-within:ring-4 focus-within:ring-accent/10"
          }`}
        >
          <Search
            size={19}
            className={`shrink-0 transition-colors ${
              listening ? "text-accent" : "text-zinc-400"
            }`}
          />

          <input
            value={listening ? transcript : query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              listening
                ? "I'm listening..."
                : "Search ideas, inspiration, aesthetics..."
            }
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm font-medium text-foreground outline-none placeholder:text-zinc-400"
          />

          {/* Microphone */}
          <button
            type="button"
            onClick={startVoiceSearch}
            aria-label={listening ? "Stop voice search" : "Search with voice"}
            aria-pressed={listening}
            title="Voice search"
            className={`relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl transition-all duration-300 sm:h-10 sm:w-10 ${
              listening
                ? "bg-accent text-white shadow-lg shadow-red-200"
                : "bg-white text-zinc-500 shadow-sm hover:bg-accent hover:text-white"
            }`}
          >
            {listening && (
              <>
                <span className="absolute inset-0 animate-ping rounded-xl bg-white/20" />
                <span className="absolute inset-1 rounded-lg border border-white/30 animate-pulse" />
              </>
            )}

            <span className="relative z-10">
              {listening ? (
                <AudioLines size={20} className="animate-pulse" />
              ) : (
                <Mic size={19} />
              )}
            </span>
          </button>

          {/* Listening indicator */}
          {listening && (
            <div className="absolute left-0 right-0 top-15 z-50 rounded-2xl border border-red-100 bg-white p-4 shadow-xl sm:left-auto sm:w-80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="absolute h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                    <span className="relative h-2.5 w-2.5 rounded-full bg-accent" />
                  </span>

                  <span className="text-xs font-bold tracking-wider text-accent">
                    LISTENING TO YOU
                  </span>
                </div>

                <button
                  type="button"
                  onClick={startVoiceSearch}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-surface"
                  aria-label="Stop listening"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Sound wave */}
              <div className="my-5 flex h-10 items-center justify-center gap-1">
                {Array.from({ length: 25 }).map((_, i) => (
                  <span
                    key={i}
                    className="w-1 rounded-full bg-accent"
                    style={{
                      height: `${8 + ((i * 17) % 29)}px`,
                      animation: `voice-wave ${
                        0.45 + (i % 5) * 0.12
                      }s ease-in-out infinite alternate`,
                      animationDelay: `${i * 0.035}s`,
                    }}
                  />
                ))}
              </div>

              <p className="text-center text-sm font-semibold text-zinc-800">
                {transcript || "Say something you're looking for..."}
              </p>

              <p className="mt-2 text-center text-xs text-muted-foreground">
                Speak naturally. We're listening.
              </p>
            </div>
          )}

          {/* Voice errors */}
          {voiceError && !listening && (
            <div className="absolute left-0 right-0 top-15 z-50 flex items-start justify-between gap-3 rounded-xl border border-red-100 bg-white p-3 text-xs text-red-600 shadow-xl sm:left-auto sm:w-80">
              {voiceError}

              <button
                type="button"
                onClick={() => setVoiceError("")}
                aria-label="Dismiss error"
              >
                <X size={15} />
              </button>
            </div>
          )}
        </form>

        {/* Profile */}
        {user ? (
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Account menu"
              aria-expanded={menuOpen}
              className={`flex h-12 items-center gap-2 rounded-2xl border p-1.5 transition-all ${
                menuOpen
                  ? "border-accent bg-accent-soft"
                  : "border-border bg-white hover:border-accent"
              }`}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-xl object-cover"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <CircleUserRound size={22} />
                </span>
              )}

              <ChevronDown
                size={15}
                className={`hidden mr-1 text-muted-foreground transition-transform sm:block ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {menuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close account menu"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setMenuOpen(false)}
                />

                <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-border bg-white p-2 shadow-2xl">
                  <div className="border-b border-border px-3 py-3">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Welcome back ✨
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => logout(false)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition hover:bg-red-50 hover:text-accent disabled:opacity-50"
                  >
                    {isLoading ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <LogOut size={18} />
                    )}
                    Log out
                  </button>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => logout(true)}
                    className="w-full rounded-xl px-3 py-3 text-left text-xs font-medium text-muted-foreground transition hover:bg-red-50 hover:text-accent disabled:opacity-50"
                  >
                    Log out of all devices
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          !isLoading && (
            <a
              href={`${apiBaseUrl}/api/v1/auth/google`}
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-2xl bg-accent px-4 text-sm font-bold text-white shadow-md shadow-red-200 transition-all hover:-translate-y-0.5 hover:bg-accent-hover active:scale-95"
            >
              <CircleUserRound size={19} />
              <span className="hidden sm:inline">Sign in</span>
            </a>
          )
        )}
      </div>

      <style>
        {`
          @keyframes voice-wave {
            from {
              transform: scaleY(0.35);
              opacity: 0.5;
            }
            to {
              transform: scaleY(1);
              opacity: 1;
            }
          }
        `}
      </style>
    </header>
  );
};

export default Header;
