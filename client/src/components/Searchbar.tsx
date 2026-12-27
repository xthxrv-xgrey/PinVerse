import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Search, X } from 'lucide-react';

const Searchbar = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const [value, setValue] = useState(q);
  const [prevQ, setPrevQ] = useState(q);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (q !== prevQ) {
    setPrevQ(q);
    setValue(q);
  }

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      const isEditable =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable;

      if (isEditable) return;

      event.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();

    const next = value.trim();
    inputRef.current?.blur();

    if (!next) {
      navigate('/explore');
      return;
    }

    navigate(`/explore?q=${encodeURIComponent(next)}`);
  };

  const onClear = () => {
    setValue('');
    inputRef.current?.focus();
  };

  return (
    <form onSubmit={onSubmit} className="relative flex-1">
      <Search
        size={18}
        className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-150 ${
          isFocused ? 'text-accent' : 'text-muted-foreground'
        }`}
        aria-hidden="true"
      />

      <input
        ref={inputRef}
        type="search"
        value={value}
        maxLength={200}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.currentTarget.blur();
          }
        }}
        placeholder="Search by mood, style, or object…"
        aria-label="Search pins"
        className="h-11 w-full rounded-xl border border-border/70 bg-secondary pl-10 pr-12 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-150 hover:border-border hover:bg-hover focus:border-accent/70 focus:bg-surface focus:outline-none sm:text-[15px] [&::-webkit-search-cancel-button]:hidden"
      />

      {value.length > 0 ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 hover:bg-hover hover:text-foreground"
        >
          <X size={15} />
        </button>
      ) : (
        <kbd
          aria-hidden="true"
          className={`pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground transition-opacity duration-150 sm:inline-block ${
            isFocused ? 'opacity-0' : 'opacity-100'
          }`}
        >
          /
        </kbd>
      )}
    </form>
  );
};

export default Searchbar;
