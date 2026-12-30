import {
  Component,
  Suspense,
  lazy,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Link2,
  Mail,
  QrCode,
  Share2,
  X,
} from "lucide-react";

const ProfileQrView = lazy(() => import("./ProfileQrView"));

class QrErrorBoundary extends Component<
  { onBack: () => void; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center gap-4">
          <div
            role="alert"
            className="flex w-full flex-col items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-surface px-4 py-10 text-center"
          >
            <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">
              Couldn&apos;t load QR code.
            </p>
            <p className="text-xs text-muted-foreground">
              Try again or copy the profile link instead.
            </p>
          </div>
          <button
            type="button"
            onClick={this.props.onBack}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
            Back
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ShareModalProps {
  open: boolean;
  url: string;
  title: string;
  text: string;
  qrUsername?: string;
  onClose: () => void;
}

const WhatsAppIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2a9.9 9.9 0 0 0-8.49 15l-1.3 4.74 4.86-1.27A9.9 9.9 0 1 0 12.04 2Zm0 18.08a8.14 8.14 0 0 1-4.15-1.14l-.3-.18-2.88.75.77-2.8-.2-.31a8.16 8.16 0 1 1 6.76 3.68Zm4.47-6.11c-.24-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.12-.16.24-.63.8-.78.96-.14.16-.28.18-.52.06a6.65 6.65 0 0 1-1.96-1.21 7.36 7.36 0 0 1-1.36-1.69c-.14-.24-.02-.37.1-.5.11-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3s-.84.82-.84 2 .86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.1.16 1.52.1.46-.07 1.45-.59 1.65-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28Z" />
  </svg>
);

const FacebookIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.87.24-1.46 1.48-1.46H16.5V4.46c-.26-.03-1.16-.11-2.21-.11-2.19 0-3.69 1.34-3.69 3.79v2.36H8.1v3h2.5V21h2.9Z" />
  </svg>
);

const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
  </svg>
);

const ThreadsIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M19 12c0-4.97-3.13-8.5-7-8.5S5 7.03 5 12s3.13 8.5 7 8.5c3.1 0 5.65-1.5 6.6-4.2" />
    <path d="M15.4 11.5c-.3-2-1.6-3.2-3.4-3.2-1.8 0-3.1 1-3.3 2.5" />
    <path d="M15.4 11.5c.2 2.4-1.1 4.2-3.2 4.2-1.7 0-2.9-.9-2.9-2.2 0-1.4 1.3-2.3 3.4-2.3 2.8 0 6.3 1.1 6.3 4.1" />
  </svg>
);

const TelegramIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M21.8 4.3 2.9 11.6c-.8.3-.8 1.4 0 1.7l4.6 1.6 1.8 5.4c.2.7 1.1.9 1.6.4l2.7-2.6 4.7 3.5c.6.4 1.4.1 1.6-.6L23 5.5c.2-.9-.4-1.5-1.2-1.2Zm-3.6 3.5-8.2 7.4-.3 3.2-1.3-4 9.8-6.6Z" />
  </svg>
);

const tileClass =
  "flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-[var(--radius-control)] border border-border bg-background px-2 py-3 text-center text-[11px] font-semibold tracking-[0.04em] text-foreground transition-colors duration-150 hover:border-foreground hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const ShareModal = ({
  open,
  url,
  title,
  text,
  qrUsername,
  onClose,
}: ShareModalProps) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0]!;
        const last = focusable[focusable.length - 1]!;
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      setCopied(false);
      setShowQr(false);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  const handleBackFromQr = () => {
    setShowQr(false);
    closeButtonRef.current?.focus();
  };

  if (!open) return null;

  const combinedText = `${text}\n${url}`;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(text);
  const encodedCombined = encodeURIComponent(combinedText);
  const encodedTitle = encodeURIComponent(title);
  const encodedEmailBody = encodeURIComponent(`${text}\n\n${url}`);

  const shareLinks = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedCombined}`,
      icon: <WhatsAppIcon />,
      external: true,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: <FacebookIcon />,
      external: true,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`,
      icon: <XIcon />,
      external: true,
    },
    {
      label: "Threads",
      href: `https://www.threads.net/intent/post?text=${encodedCombined}`,
      icon: <ThreadsIcon />,
      external: true,
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      icon: <TelegramIcon />,
      external: true,
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodedTitle}&body=${encodedEmailBody}`,
      icon: <Mail size={20} strokeWidth={1.8} aria-hidden="true" />,
      external: false,
    },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy link");
    }
  };

  const handleNativeShare = async () => {
    try {
      await navigator.share({ title, text, url });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Couldn't open share menu");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-md rounded-t-[var(--radius-card)] border border-foreground border-b-0 bg-background p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-16px_48px_rgba(0,0,0,0.2)] sm:rounded-[var(--radius-card)] sm:border-b sm:p-6 sm:shadow-[0_24px_60px_rgba(0,0,0,0.2)]"
      >
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-border pb-3.5">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-display text-lg font-extrabold tracking-[-0.02em] text-foreground"
            >
              {showQr && qrUsername ? "Profile QR code" : "Share"}
            </h2>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {showQr && qrUsername ? `@${qrUsername}` : title}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {showQr && qrUsername ? (
          <QrErrorBoundary onBack={handleBackFromQr}>
            <Suspense
              fallback={
                <div className="flex flex-col items-center gap-3 py-4">
                  <div className="skeleton-shimmer h-[232px] w-[232px] rounded-[var(--radius-control)] border border-border" />
                  <p className="text-sm font-semibold text-foreground">
                    @{qrUsername}
                  </p>
                </div>
              }
            >
              <ProfileQrView
                url={url}
                username={qrUsername}
                onBack={handleBackFromQr}
              />
            </Suspense>
          </QrErrorBoundary>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => void handleCopy()}
              className={tileClass}
            >
              {copied ? (
                <Check size={20} strokeWidth={2} aria-hidden="true" />
              ) : (
                <Link2 size={20} strokeWidth={1.8} aria-hidden="true" />
              )}
              <span>{copied ? "Copied" : "Copy link"}</span>
            </button>

            {qrUsername && (
              <button
                type="button"
                onClick={() => {
                  setShowQr(true);
                  closeButtonRef.current?.focus();
                }}
                className={tileClass}
              >
                <QrCode size={20} strokeWidth={1.8} aria-hidden="true" />
                <span>QR code</span>
              </button>
            )}

            {shareLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                {...(item.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className={tileClass}
              >
                {item.icon}
                <span>{item.label}</span>
              </a>
            ))}

            {canNativeShare && (
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className={tileClass}
              >
                <Share2 size={20} strokeWidth={1.8} aria-hidden="true" />
                <span>More</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ShareModal;
