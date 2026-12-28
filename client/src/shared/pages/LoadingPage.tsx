import { BrandLockup } from "@/shared/components/BrandLogo";

export default function LoadingPage() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-foreground"
    >
      <div className="brand-pulse">
        <BrandLockup size="lg" showTagline />
      </div>

      <div
        aria-hidden="true"
        className="mt-8 h-[2px] w-40 overflow-hidden bg-border"
      >
        <div className="loading-bar h-full w-1/2 bg-foreground" />
      </div>

      <span className="sr-only">Loading PinVerse</span>
    </div>
  );
}
