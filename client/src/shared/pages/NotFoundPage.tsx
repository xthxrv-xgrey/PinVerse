import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowUpRight, Home } from "lucide-react";
import { BRAND_NAME, BRAND_TAGLINE, BrandLockup } from "@/shared/components/BrandLogo";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 text-foreground">
      {/* Top Navigation */}
      <div className="absolute left-0 right-0 top-0 flex items-center justify-between border-b border-border px-6 py-5 sm:px-12">
        <Link
          to="/"
          aria-label="PinVerse Home"
          className="transition-opacity hover:opacity-75"
        >
          <BrandLockup size="sm" />
        </Link>

        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
          Error 404
        </span>
      </div>

      {/* Main Content */}
      <section className="w-full max-w-4xl py-28 text-center">
        {/* Error Label */}
        <div className="mb-8 flex items-center justify-center gap-3">
          <span className="h-px w-8 bg-foreground/30" aria-hidden="true" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-muted-foreground">
            Page Not Found
          </span>
          <span className="h-px w-8 bg-foreground/30" aria-hidden="true" />
        </div>

        {/* Huge 404 */}
        <h1 className="select-none font-display text-[132px] font-extrabold leading-[0.82] tracking-[-0.06em] text-foreground sm:text-[210px] md:text-[260px]">
          404<span className="text-border">.</span>
        </h1>

        {/* Message */}
        <div className="mx-auto mt-12 max-w-md">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
            That frame wandered off.
          </h2>

          <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
            The page you're looking for doesn't exist or has moved. Let's get
            you back to the wall.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="group flex h-12 w-full items-center justify-center gap-2.5 rounded-[var(--radius-control)] border border-foreground bg-foreground px-7 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors duration-150 hover:bg-accent-hover sm:w-auto"
          >
            <Home size={15} strokeWidth={2} aria-hidden="true" />
            Back to Home
            <ArrowUpRight
              size={15}
              strokeWidth={2}
              aria-hidden="true"
              className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>

          <button
            onClick={() => navigate(-1)}
            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-[var(--radius-control)] border border-foreground bg-background px-7 text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition-colors duration-150 hover:bg-foreground hover:text-background sm:w-auto"
          >
            <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
            Go Back
          </button>
        </div>
      </section>

      {/* Bottom Footer */}
      <footer className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-between gap-2 border-t border-border px-6 py-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground sm:flex-row sm:px-12">
        <span>
          © {new Date().getFullYear()} {BRAND_NAME}
        </span>
        <span>{BRAND_TAGLINE}</span>
        <span>HTTP 404</span>
      </footer>
    </main>
  );
};

export default NotFoundPage;
