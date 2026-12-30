import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router";
import {
  AlertCircle,
  AudioLines,
  Camera,
  Mic,
  Search,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useImageSearch } from "@/features/pins/context/imageSearchContext";
import { ALLOWED_IMAGE_TYPES } from "@/features/pins/utils/imageFile";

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

const iconButtonBase =
  "relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-control)] border border-border bg-background text-muted-foreground transition-colors duration-150 hover:border-foreground hover:bg-foreground hover:text-background md:h-9 md:w-9";

const useIsDesktop = () => {
  const [isDesktop, setIsDesktop] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 768px)").matches,
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (event: MediaQueryListEvent) =>
      setIsDesktop(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isDesktop;
};

const HeaderSearchForm = () => {
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const { isAuthenticated } = useAuth();
  const { selectFile, clear: clearImageSearch, notifyGuest } = useImageSearch();

  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [voiceError, setVoiceError] = useState("");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const submitSearch = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;

    recognitionRef.current?.abort();
    recognitionRef.current = null;
    setListening(false);
    setQuery(trimmed);
    clearImageSearch();
    navigate(`/explore?q=${encodeURIComponent(trimmed)}`);
  };

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const handleImageButtonClick = () => {
    if (!isAuthenticated) {
      notifyGuest();
      return;
    }
    fileInputRef.current?.click();
  };

  const handleImagePicked = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    // Reset so choosing the exact same file twice still triggers onChange.
    event.target.value = "";
    if (!picked) return;

    const started = selectFile(picked);
    if (started) {
      setQuery("");
      navigate("/explore");
    }
  };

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

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitSearch(query);
      }}
      className={`group relative flex h-12 min-w-0 flex-1 items-center rounded-[var(--radius-control)] border px-2 transition-colors duration-150 md:h-12 md:px-3.5 ${
        listening
          ? "border-foreground bg-background ring-1 ring-foreground"
          : "border-border bg-surface hover:border-foreground/40 focus-within:border-foreground focus-within:bg-background"
      }`}
    >
      <Search
        size={18}
        strokeWidth={1.8}
        aria-hidden="true"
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
            : isDesktop
              ? "Search frames, moods, aesthetics..."
              : "Search"
        }
        aria-label="Search pins"
        className="h-full min-w-0 flex-1 bg-transparent px-2 text-base font-medium text-foreground outline-none placeholder:text-subtle-foreground focus-visible:outline-none md:px-3 md:text-sm"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept={ALLOWED_IMAGE_TYPES.join(",")}
        onChange={handleImagePicked}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          onClick={handleImageButtonClick}
          aria-label="Search by image"
          title="Search by image"
          className={iconButtonBase}
        >
          <Camera size={17} strokeWidth={1.8} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={startVoiceSearch}
          aria-label={listening ? "Stop voice search" : "Search with voice"}
          aria-pressed={listening}
          title="Voice search"
          className={
            listening
              ? "relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-control)] border border-foreground bg-foreground text-background transition-colors duration-150 md:h-9 md:w-9"
              : iconButtonBase
          }
        >
          {listening && (
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-pulse border border-background/40"
            />
          )}

          <span className="relative z-10">
            {listening ? (
              <AudioLines size={17} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Mic size={17} strokeWidth={1.8} aria-hidden="true" />
            )}
          </span>
        </button>
      </div>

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
              <X size={15} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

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
            <X size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}
    </form>
  );
};

export default HeaderSearchForm;
