import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router";
import { BRAND_TAGLINE, BrandLockup } from "@/shared/components/BrandLogo";

const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

const Login = () => {
  return (
    <div className="grid min-h-screen w-full bg-background text-foreground lg:grid-cols-[1.15fr_0.85fr]">
      {/* Editorial Cover Panel */}
      <aside className="relative isolate hidden flex-col justify-between overflow-hidden bg-foreground p-12 text-background lg:flex xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.09]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        <BrandLockup size="md" inverted showTagline />

        <div className="max-w-lg">
          <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
            Visual Discovery
          </p>
          <h2 className="font-display text-5xl font-extrabold leading-[0.98] tracking-[-0.04em] xl:text-6xl">
            Good frames.
            <br />
            <span className="text-white/45">Zero noise.</span>
          </h2>
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
            Save the images that stop you mid-scroll and find what matches by
            sight or word.
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/15 pt-5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/55">
          <span>© {new Date().getFullYear()} PinVerse</span>
          <span>{BRAND_TAGLINE}</span>
        </div>
      </aside>

      {/* Sign-in Column */}
      <main className="flex min-h-screen flex-col items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <BrandLockup size="md" showTagline />
          </div>

          <div className="border-t-2 border-foreground pt-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-subtle-foreground">
              Member Access
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-[-0.04em] text-foreground">
              Sign in.
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Pick up where your wall left off.
            </p>

            <a
              href={`${apiBaseUrl}/api/v1/auth/google`}
              className="group mt-9 inline-flex h-12 w-full items-center justify-between rounded-[var(--radius-control)] border border-foreground bg-foreground px-5 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors duration-150 hover:bg-accent-hover"
            >
              <span className="inline-flex items-center gap-3">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M21.8 12.23c0-.72-.06-1.41-.18-2.07H12v3.92h5.5a4.7 4.7 0 0 1-2.04 3.09v2.57h3.3c1.93-1.78 3.04-4.4 3.04-7.51Z" />
                  <path d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.57c-.91.61-2.08.98-3.46.98-2.66 0-4.91-1.8-5.72-4.21H2.87v2.65A10 10 0 0 0 12 22Z" />
                  <path d="M6.28 13.73a5.98 5.98 0 0 1 0-3.46V7.62H2.87a10 10 0 0 0 0 8.76l3.41-2.65Z" />
                  <path d="M12 6.06c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 2.99 14.76 2 12 2a10 10 0 0 0-9.13 5.62l3.41 2.65C7.09 7.86 9.34 6.06 12 6.06Z" />
                </svg>
                Continue with Google
              </span>
              <ArrowUpRight
                size={16}
                strokeWidth={2}
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </div>

          <p className="mt-8 border-t border-border pt-5 text-[11px] uppercase tracking-[0.16em] text-subtle-foreground lg:hidden">
            {BRAND_TAGLINE}
          </p>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Link
              to="/privacy"
              className="underline underline-offset-4 transition-colors hover:text-foreground"
            >
              Privacy Policy
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;
