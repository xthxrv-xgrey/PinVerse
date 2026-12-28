import { ScanSearch, Mic } from "lucide-react";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

type Recognition = {
  onresult: (e: { results: { transcript: string }[][] }) => void;
  onerror: () => void;
  onend: () => void;
  start: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};

const Searchbar = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const [search, setSearch] = useState(q);
  const [prevQ, setPrevQ] = useState(q);
  const [listening, setListening] = useState(false);

  // keep the input in step with the URL
  if (q !== prevQ) {
    setPrevQ(q);
    setSearch(q);
  }

  const handleSearch = (text = search) => {
    const next = text.trim().slice(0, 200);
    if (next) navigate(`/explore?q=${encodeURIComponent(next)}`);
  };

  const handleVoiceSearch = () => {
    const w = window as SpeechWindow;
    const Speech = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Speech) return alert("Voice search isn't supported in this browser");

    const recognition = new Speech();
    recognition.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript;
      if (!text) return;
      setSearch(text);
      handleSearch(text);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  };

  const buttonClass =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-transparent text-foreground transition-colors duration-150 hover:border-foreground hover:bg-foreground hover:text-background";

  return (
    <div className="flex w-full items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface p-1.5 focus-within:border-foreground focus-within:bg-background">
      <input
        type="text"
        value={search}
        maxLength={200}
        onChange={(e) => setSearch(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSearch();
        }}
        placeholder="Search PinVerse..."
        aria-label="Search pins"
        className="h-9 min-w-0 flex-1 bg-transparent px-2.5 text-sm font-medium text-foreground placeholder:text-subtle-foreground outline-none focus-visible:outline-none"
      />
      <button
        type="button"
        onClick={() => handleSearch()}
        aria-label="Search"
        className={buttonClass}
      >
        <ScanSearch size={19} strokeWidth={1.8} />
      </button>
      <button
        type="button"
        onClick={handleVoiceSearch}
        disabled={listening}
        aria-label="Voice search"
        className={`${buttonClass} ${listening ? "animate-pulse bg-foreground text-background" : ""}`}
      >
        <Mic size={19} strokeWidth={1.8} />
      </button>
    </div>
  );
};

export default Searchbar;
