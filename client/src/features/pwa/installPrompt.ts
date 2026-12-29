export type InstallPlatform = "chromium" | "ios" | "macos-safari" | "unsupported";

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt: () => Promise<void>;
}

const DISMISS_STORAGE_KEY = "pinverse:pwa-install-dismissed-until";
const DISMISS_DURATION_MS = 3 * 24 * 60 * 60 * 1000;
export const INSTALL_PROMPT_DELAY_MS = 12_000;

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let appInstalled = false;
let initialized = false;
const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of listeners) {
    listener();
  }
};

const handleBeforeInstallPrompt = (event: Event) => {
  event.preventDefault();
  deferredPrompt = event as BeforeInstallPromptEvent;
  notify();
};

const handleAppInstalled = () => {
  deferredPrompt = null;
  appInstalled = true;
  notify();
};

export const initInstallPromptListeners = (): void => {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  window.addEventListener("appinstalled", handleAppInstalled);
};

// Capture beforeinstallprompt and appinstalled immediately on module load.
initInstallPromptListeners();

export const subscribeInstallPrompt = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const isAppInstalled = (): boolean => appInstalled;

export const isStandaloneMode = (): boolean => {
  if (typeof window === "undefined") return false;
  const displayModeStandalone =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return displayModeStandalone || iosStandalone;
};

const isIOSOrIPadOS = (): boolean => {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const isIPhoneIPadIPod = /iphone|ipad|ipod/i.test(ua);
  const isTouchMac =
    (navigator.platform === "MacIntel" || /macintosh|mac os x/i.test(ua)) &&
    navigator.maxTouchPoints > 1;
  return isIPhoneIPadIPod || isTouchMac;
};

const isMacOSSafari17Plus = (): boolean => {
  if (typeof navigator === "undefined" || isIOSOrIPadOS()) return false;
  const ua = navigator.userAgent;
  const isMac = /macintosh|mac os x/i.test(ua);
  const isSafari =
    /safari/i.test(ua) &&
    !/chrome|chromium|crios|edg|opr|opera|fxios|firefox|brave|vivaldi/i.test(
      ua,
    );
  if (!isMac || !isSafari) return false;

  const versionMatch = /version\/(\d+)/i.exec(ua);
  if (!versionMatch) return false;
  return Number(versionMatch[1]) >= 17;
};

export const getInstallPlatform = (): InstallPlatform => {
  if (deferredPrompt) return "chromium";
  if (isIOSOrIPadOS()) return "ios";
  if (isMacOSSafari17Plus()) return "macos-safari";
  return "unsupported";
};

export const isDismissedRecently = (): boolean => {
  try {
    const raw = window.localStorage.getItem(DISMISS_STORAGE_KEY);
    if (!raw) return false;
    const until = Number(raw);
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
};

export const dismissInstallPrompt = (): void => {
  try {
    window.localStorage.setItem(
      DISMISS_STORAGE_KEY,
      String(Date.now() + DISMISS_DURATION_MS),
    );
  } catch {
    // Ignore storage failures (e.g. private browsing restrictions).
  }
};

export const promptNativeInstall = async (): Promise<
  "accepted" | "dismissed" | "unavailable"
> => {
  const promptEvent = deferredPrompt;
  if (!promptEvent) return "unavailable";

  // The native prompt event can only be used once.
  deferredPrompt = null;
  notify();

  try {
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === "dismissed") {
      dismissInstallPrompt();
    } else {
      appInstalled = true;
      notify();
    }
    return outcome;
  } catch {
    dismissInstallPrompt();
    return "dismissed";
  }
};
