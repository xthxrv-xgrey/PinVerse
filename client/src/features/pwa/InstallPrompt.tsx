import { useCallback, useEffect, useId, useState } from "react";
import { Download, Share, X } from "lucide-react";
import { BrandMark } from "@/shared/components/BrandLogo";
import {
  INSTALL_PROMPT_DELAY_MS,
  dismissInstallPrompt,
  getInstallPlatform,
  isAppInstalled,
  isDismissedRecently,
  isStandaloneMode,
  promptNativeInstall,
  subscribeInstallPrompt,
  type InstallPlatform,
} from "./installPrompt";

const InstallPrompt = () => {
  const titleId = useId();
  const descId = useId();

  const [delayElapsed, setDelayElapsed] = useState(false);
  const [standalone, setStandalone] = useState(isStandaloneMode);
  const [installed, setInstalled] = useState(isAppInstalled);
  const [dismissed, setDismissed] = useState(isDismissedRecently);
  const [platform, setPlatform] = useState<InstallPlatform>(getInstallPlatform);
  const [installing, setInstalling] = useState(false);

  const handleDismiss = useCallback(() => {
    dismissInstallPrompt();
    setDismissed(true);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDelayElapsed(true);
    }, INSTALL_PROMPT_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const sync = () => {
      setInstalled(isAppInstalled());
      setStandalone(isStandaloneMode());
      setPlatform(getInstallPlatform());
    };

    const unsubscribe = subscribeInstallPrompt(sync);

    if (typeof window.matchMedia !== "function") {
      return unsubscribe;
    }

    const mediaQuery = window.matchMedia("(display-mode: standalone)");
    const onChange = () => setStandalone(isStandaloneMode());
    mediaQuery.addEventListener("change", onChange);

    return () => {
      unsubscribe();
      mediaQuery.removeEventListener("change", onChange);
    };
  }, []);

  const visible =
    delayElapsed &&
    !standalone &&
    !installed &&
    !dismissed &&
    platform !== "unsupported";

  useEffect(() => {
    if (!visible) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleDismiss();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, handleDismiss]);

  if (!visible) return null;

  const handleInstall = async () => {
    if (installing) return;
    setInstalling(true);
    try {
      const outcome = await promptNativeInstall();
      if (outcome === "accepted") {
        setInstalled(true);
      } else {
        setDismissed(true);
      }
    } finally {
      setInstalling(false);
    }
  };

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="pwa-install-prompt fixed z-30 rounded-[var(--radius-control)] border border-foreground bg-background p-4 text-foreground shadow-[0_14px_34px_rgba(10,10,10,0.12)]"
    >
      <div className="flex items-start gap-3">
        <BrandMark size={32} className="mt-0.5" />

        <div className="min-w-0 flex-1">
          <h2
            id={titleId}
            className="font-display text-sm font-extrabold tracking-[-0.02em] text-foreground"
          >
            Install PinVerse
          </h2>

          {platform === "chromium" && (
            <p
              id={descId}
              className="mt-1 text-xs leading-5 text-muted-foreground"
            >
              Add PinVerse to your device for quick, standalone access.
            </p>
          )}

          {platform === "ios" && (
            <p
              id={descId}
              className="mt-1 text-xs leading-5 text-muted-foreground"
            >
              Tap{" "}
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <Share size={12} strokeWidth={2} aria-hidden="true" />
                Share
              </span>{" "}
              then <span className="font-semibold text-foreground">Add to Home Screen</span>.
            </p>
          )}

          {platform === "macos-safari" && (
            <p
              id={descId}
              className="mt-1 text-xs leading-5 text-muted-foreground"
            >
              Choose{" "}
              <span className="font-semibold text-foreground">File</span> →{" "}
              <span className="font-semibold text-foreground">Add to Dock</span>{" "}
              in Safari.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close install prompt"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
        >
          <X size={15} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3.5 flex items-center gap-2">
        {platform === "chromium" && (
          <button
            type="button"
            disabled={installing}
            onClick={() => void handleInstall()}
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-foreground bg-foreground px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={13} strokeWidth={2} aria-hidden="true" />
            Install App
          </button>
        )}

        <button
          type="button"
          onClick={handleDismiss}
          className={`inline-flex h-9 items-center justify-center rounded-[var(--radius-control)] border border-border bg-background px-3.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-foreground hover:bg-surface hover:text-foreground ${
            platform === "chromium" ? "" : "w-full"
          }`}
        >
          Maybe Later
        </button>
      </div>
    </aside>
  );
};

export default InstallPrompt;
