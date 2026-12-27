import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { ArrowLeft } from 'lucide-react';

import logo from '@/assets/logo/logo.png';
import { useAuthStore } from '@/features/auth/state/auth.store';
import GoogleLoginButton from '@/features/auth/ui/GoogleLoginButton';
import type { Pin } from '@/features/pins/api/pins.types';
import { useFeed } from '@/features/pins/hooks/useFeed';

const FALLBACK_TILES = [
  { ratio: '3 / 4', bg: 'from-[#f2d6ce] via-[#e9c4b8] to-[#f7ebe6]' },
  { ratio: '4 / 5', bg: 'from-[#e4e2d8] via-[#d7d3c6] to-[#f0eee8]' },
  { ratio: '1 / 1', bg: 'from-[#f4e3d0] via-[#e8cdb2] to-[#faf2e9]' },
  { ratio: '3 / 4', bg: 'from-[#dce3de] via-[#c7d3cb] to-[#eef2ef]' },
  { ratio: '4 / 3', bg: 'from-[#ebd8da] via-[#dec0c4] to-[#f6ecee]' },
  { ratio: '2 / 3', bg: 'from-[#e6e1d8] via-[#cfc8b9] to-[#f4f1ec]' },
  { ratio: '4 / 5', bg: 'from-[#f0d9cf] via-[#e0beb0] to-[#f8ede8]' },
  { ratio: '1 / 1', bg: 'from-[#dfe2e6] via-[#cbd1d8] to-[#f0f2f4]' },
  { ratio: '3 / 4', bg: 'from-[#f3e6d6] via-[#e6d0b6] to-[#faf4ec]' },
  { ratio: '4 / 5', bg: 'from-[#e3dfd6] via-[#d2ccc0] to-[#f2f0ea]' },
  { ratio: '3 / 4', bg: 'from-[#e9d5d6] via-[#d9babd] to-[#f6ecec]' },
  { ratio: '1 / 1', bg: 'from-[#dce0d8] via-[#c8cfc2] to-[#eef0ec]' },
  { ratio: '4 / 5', bg: 'from-[#efe1d4] via-[#dec7b2] to-[#f7f0ea]' },
  { ratio: '3 / 4', bg: 'from-[#e1e0db] via-[#cfcdc5] to-[#f1f0ed]' },
  { ratio: '2 / 3', bg: 'from-[#f4d8d2] via-[#e6bbb3] to-[#f9eeeb]' },
];

const CollageTile = ({ pin }: { pin: Pin }) => {
  const [loaded, setLoaded] = useState(false);
  const hasDimensions = pin.width > 0 && pin.height > 0;
  const aspectRatio = hasDimensions ? `${pin.width} / ${pin.height}` : '3 / 4';

  const handleImageRef = (node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0 && !loaded) {
      setLoaded(true);
    }
  };

  return (
    <div
      className="relative overflow-hidden rounded-2xl bg-secondary ring-1 ring-black/[0.05]"
      style={{ aspectRatio }}
    >
      <img
        ref={handleImageRef}
        src={pin.imageUrl}
        alt=""
        width={hasDimensions ? pin.width : undefined}
        height={hasDimensions ? pin.height : undefined}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

const LoginCollage = ({ pins }: { pins: Pin[] }) => {
  const colCount = 5;

  const pinColumns = useMemo(() => {
    if (pins.length === 0) return null;

    const cols: Pin[][] = Array.from({ length: colCount }, () => []);
    pins.forEach((pin, idx) => {
      cols[idx % colCount].push(pin);
    });

    return cols;
  }, [pins]);

  const fallbackColumns = useMemo(() => {
    const cols: (typeof FALLBACK_TILES)[number][][] = Array.from({ length: colCount }, () => []);
    FALLBACK_TILES.forEach((tile, idx) => {
      cols[idx % colCount].push(tile);
    });
    return cols;
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-background"
    >
      <div className="grid h-full w-full scale-[1.06] grid-cols-3 gap-3 p-3 sm:gap-4 sm:p-4 md:grid-cols-5">
        {pinColumns
          ? pinColumns.map((col, colIndex) => (
              <div
                key={colIndex}
                className={`flex flex-col gap-3 sm:gap-4 ${
                  colIndex >= 3 ? 'hidden md:flex' : ''
                } ${colIndex % 2 === 1 ? '-translate-y-8' : 'translate-y-2'}`}
              >
                {col.map((pin) => (
                  <CollageTile key={pin._id} pin={pin} />
                ))}
              </div>
            ))
          : fallbackColumns.map((col, colIndex) => (
              <div
                key={colIndex}
                className={`flex flex-col gap-3 sm:gap-4 ${
                  colIndex >= 3 ? 'hidden md:flex' : ''
                } ${colIndex % 2 === 1 ? '-translate-y-10' : 'translate-y-4'}`}
              >
                {col.map((tile, tileIdx) => (
                  <div
                    key={tileIdx}
                    className={`w-full rounded-2xl bg-gradient-to-br ${tile.bg} ring-1 ring-black/[0.04]`}
                    style={{ aspectRatio: tile.ratio }}
                  />
                ))}
              </div>
            ))}
      </div>

      {/* Warm light readability scrim */}
      <div className="absolute inset-0 bg-background/55 md:bg-background/45" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(248,247,244,0.88)_0%,rgba(248,247,244,0.45)_52%,rgba(248,247,244,0.22)_100%)]" />
    </div>
  );
};

const Login = () => {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isAuthReady = useAuthStore((state) => state.isAuthReady);
  const feed = useFeed();

  // Use only the first page of the feed for the background collage.
  const firstPagePins = feed.data?.pages[0]?.pins ?? [];

  if (!isAuthReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background">
        <span
          aria-hidden="true"
          className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-accent"
        />
        <p className="text-sm text-muted-foreground">Checking your session…</p>
      </div>
    );
  }

  if (accessToken) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <LoginCollage pins={firstPagePins} />

      <div className="glass-panel relative z-10 w-full max-w-md rounded-3xl p-8 text-center backdrop-blur-md sm:p-10 md:backdrop-blur-xl">
        <img
          src={logo}
          alt="PinVerse"
          className="mx-auto mb-5 h-12 w-12 object-contain"
        />

        <h1
          className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Welcome to PinVerse
        </h1>

        <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          Collect visual inspiration and search every image by mood, style, or idea.
        </p>

        <div className="mt-8">
          <GoogleLoginButton fullWidth />
        </div>

        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground"
        >
          <ArrowLeft size={14} />
          Browse without signing in
        </Link>
      </div>
    </section>
  );
};

export default Login;
