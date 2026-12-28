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
    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-black transition-all duration-150 hover:bg-gray-300 active:scale-95";

  return (
    <div className="flex w-full items-center gap-2 rounded-2xl bg-stone-200 p-2 shadow-sm">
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
        className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm font-semibold text-black placeholder:text-gray-600 outline-none"
      />
      <button
        type="button"
        onClick={() => handleSearch()}
        aria-label="Search"
        className={buttonClass}
      >
        <ScanSearch size={22} />
      </button>
      <button
        type="button"
        onClick={handleVoiceSearch}
        disabled={listening}
        aria-label="Voice search"
        className={`${buttonClass} ${listening ? "animate-pulse bg-red-200" : ""}`}
      >
        <Mic size={22} />
      </button>
    </div>
  );
};

export default Searchbar;
