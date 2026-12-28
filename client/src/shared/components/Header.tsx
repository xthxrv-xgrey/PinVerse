import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import {
  AlertCircle,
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

const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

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
      toast.success(
        everywhere ? "Logged out of all devices" : "Logged out",
      );
      setMenuOpen(false);
    } catch {
      toast.error("Couldn't log out. Try again.");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur-md">
      <div className="flex h-[var(--spacing-header)] items-center gap-3 px-3 sm:gap-4 sm:px-5 lg:px-7">
        {/* Search bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch(query);
          }}
          className={`group relative flex h-11 min-w-0 flex-1 items-center rounded-[var(--radius-control)] border px-3 transition-colors duration-150 sm:h-12 sm:px-3.5 ${
            listening
              ? "border-foreground bg-background ring-1 ring-foreground"
              : "border-border bg-surface hover:border-foreground/40 focus-within:border-foreground focus-within:bg-background"
          }`}
        >
          <Search
            size={18}
            strokeWidth={1.8}
            className={`shrink-0 transition-colors ${
              listening ? "text-foreground" : "text-subtle-foreground"
            }`}
          />

          <input
            value={listening ? transcript : query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              listening
                ? "Listening..."
                : "Search frames, moods, aesthetics..."
            }
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm font-medium text-foreground outline-none placeholder:text-subtle-foreground focus-visible:outline-none"
          />

          {/* Microphone */}
          <button
            type="button"
            onClick={startVoiceSearch}
            aria-label={listening ? "Stop voice search" : "Search with voice"}
            aria-pressed={listening}
            title="Voice search"
            className={`relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-control)] border transition-colors duration-150 sm:h-9 sm:w-9 ${
              listening
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-background text-muted-foreground hover:border-foreground hover:bg-foreground hover:text-background"
            }`}
          >
            {listening && (
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-pulse border border-background/40"
              />
            )}

            <span className="relative z-10">
              {listening ? (
                <AudioLines size={17} strokeWidth={2} />
              ) : (
                <Mic size={17} strokeWidth={1.8} />
              )}
            </span>
          </button>

          {/* Listening indicator */}
          {listening && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-[var(--radius-control)] border border-foreground bg-background p-5 shadow-[0_14px_40px_rgba(0,0,0,0.12)] sm:left-auto sm:w-80">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute h-full w-full animate-ping rounded-full bg-foreground opacity-50" />
                    <span className="relative h-2 w-2 rounded-full bg-foreground" />
                  </span>

                  <span className="font-display text-[11px] font-bold uppercase tracking-[0.18em] text-foreground">
                    Listening
                  </span>
                </div>

                <button
                  type="button"
                  onClick={startVoiceSearch}
                  className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                  aria-label="Stop listening"
                >
                  <X size={15} strokeWidth={2} />
                </button>
              </div>

              {/* Monochrome sound wave */}
              <div className="my-5 flex h-10 items-center justify-center gap-1">
                {Array.from({ length: 25 }).map((_, i) => (
                  <span
                    key={i}
                    className="voice-wave-bar w-[2px] bg-foreground"
                    style={{
                      height: `${8 + ((i * 17) % 29)}px`,
                      animationDuration: `${0.45 + (i % 5) * 0.12}s`,
                      animationDelay: `${i * 0.035}s`,
                    }}
                  />
                ))}
              </div>

              <p className="text-center text-sm font-semibold text-foreground">
                {transcript || "Say what you're looking for."}
              </p>

              <p className="mt-1.5 text-center text-xs text-subtle-foreground">
                Speak naturally. We'll catch it.
              </p>
            </div>
          )}

          {/* Voice errors — unmistakable monochrome framing with icon */}
          {voiceError && !listening && (
            <div
              role="alert"
              className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 flex items-start gap-2.5 rounded-[var(--radius-control)] border border-foreground border-l-4 bg-background p-3.5 text-xs text-foreground shadow-[0_14px_40px_rgba(0,0,0,0.12)] sm:left-auto sm:w-80"
            >
              <AlertCircle
                size={16}
                strokeWidth={2}
                className="mt-0.5 shrink-0 text-foreground"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold uppercase tracking-[0.12em]">
                  Voice search error
                </p>
                <p className="mt-0.5 text-muted-foreground">{voiceError}</p>
              </div>

              <button
                type="button"
                onClick={() => setVoiceError("")}
                aria-label="Dismiss error"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                <X size={14} strokeWidth={2} />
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
              className={`flex h-11 items-center gap-2 rounded-[var(--radius-control)] border px-1.5 transition-colors sm:h-12 ${
                menuOpen
                  ? "border-foreground bg-surface"
                  : "border-border bg-background hover:border-foreground"
              }`}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full object-cover ring-1 ring-border"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-foreground">
                  <CircleUserRound size={20} strokeWidth={1.7} />
                </span>
              )}

              <ChevronDown
                size={14}
                strokeWidth={2}
                className={`mr-0.5 hidden text-muted-foreground transition-transform duration-150 sm:block ${
                  menuOpen ? "rotate-180 text-foreground" : ""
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

                <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-64 overflow-hidden rounded-[var(--radius-control)] border border-foreground bg-background p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.12)]">
                  <div className="border-b border-border px-3 py-3">
                    <p className="truncate font-display text-sm font-bold tracking-tight text-foreground">
                      {user.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-medium text-muted-foreground">
                      @{user.username}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-subtle-foreground">
                      Good eye. Keep it.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => logout(false)}
                    className="mt-1 flex w-full items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-foreground hover:text-background disabled:opacity-50"
                  >
                    {isLoading ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <LogOut size={16} strokeWidth={1.8} />
                    )}
                    Log out
                  </button>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => logout(true)}
                    className="w-full rounded-[var(--radius-control)] px-3 py-2.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground disabled:opacity-50"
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
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover sm:h-12 sm:px-5"
            >
              <CircleUserRound size={17} strokeWidth={1.8} />
              <span className="hidden sm:inline">Sign in</span>
            </a>
          )
        )}
      </div>
    </header>
  );
};

export default Header;
