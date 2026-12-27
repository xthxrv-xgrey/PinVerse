import { Link } from 'react-router';
import { ArrowLeft, Compass } from 'lucide-react';

const NotFound = () => {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center text-foreground">
      <p
        className="text-[88px] font-extrabold leading-none tracking-tighter text-accent sm:text-[120px]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        404
      </p>

      <h1
        className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        This page wandered off
      </h1>

      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base">
        The link might be broken or the page doesn&apos;t exist anymore.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-surface transition-opacity duration-150 hover:opacity-90"
        >
          <ArrowLeft size={15} />
          Back home
        </Link>
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-hover"
        >
          <Compass size={15} />
          Explore pins
        </Link>
      </div>
    </section>
  );
};

export default NotFound;
