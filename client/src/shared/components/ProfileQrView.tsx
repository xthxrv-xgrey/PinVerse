import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Download } from "lucide-react";
import QRCode from "qrcode";

interface ProfileQrViewProps {
  url: string;
  username: string;
  onBack: () => void;
}

const ProfileQrView = ({ url, username, onBack }: ProfileQrViewProps) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    QRCode.toDataURL(url, {
      margin: 4,
      width: 512,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    })
      .then((result) => {
        if (!cancelled) {
          setDataUrl(result);
          setError(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDataUrl(null);
          setError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div className="flex flex-col items-center gap-4">
      {error ? (
        <div
          role="alert"
          className="flex w-full flex-col items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-surface px-4 py-10 text-center"
        >
          <AlertCircle size={22} strokeWidth={1.8} aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">
            Couldn&apos;t generate QR code.
          </p>
          <p className="text-xs text-muted-foreground">
            Try again or copy the profile link instead.
          </p>
        </div>
      ) : dataUrl ? (
        <div className="flex flex-col items-center gap-3">
          <div className="rounded-[var(--radius-control)] border border-border bg-white p-3">
            <img
              src={dataUrl}
              alt={`QR code for @${username}`}
              width={208}
              height={208}
              className="block h-52 w-52"
            />
          </div>
          <p className="text-sm font-semibold text-foreground">@{username}</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="skeleton-shimmer h-[232px] w-[232px] rounded-[var(--radius-control)] border border-border" />
          <p className="text-sm font-semibold text-foreground">@{username}</p>
        </div>
      )}

      <div className="flex w-full items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          Back
        </button>

        {dataUrl && !error && (
          <a
            href={dataUrl}
            download={`${username}-pinverse-qr.png`}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            <Download size={14} strokeWidth={2} aria-hidden="true" />
            Download PNG
          </a>
        )}
      </div>
    </div>
  );
};

export default ProfileQrView;
