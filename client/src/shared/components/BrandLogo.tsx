interface BrandMarkProps {
  size?: number;
  inverted?: boolean;
  className?: string;
}

export const BRAND_NAME = "PinVerse";
export const BRAND_TAGLINE = "Good eye. Keep it.";

export const BrandMark = ({
  size = 32,
  inverted = false,
  className = "",
}: BrandMarkProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect width="32" height="32" fill={inverted ? "#ffffff" : "#0a0a0a"} />
      <path
        fill={inverted ? "#0a0a0a" : "#ffffff"}
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16 5.5C11.8579 5.5 8.5 8.85786 8.5 13C8.5 16.526 10.9333 19.4841 14.2143 20.2827V27H17.7857V20.2827C21.0667 19.4841 23.5 16.526 23.5 13C23.5 8.85786 20.1421 5.5 16 5.5ZM16 16C14.3431 16 13 14.6569 13 13C13 11.3431 14.3431 10 16 10C17.6569 10 19 11.3431 19 13C19 14.6569 17.6569 16 16 16Z"
      />
    </svg>
  );
};

interface BrandLockupProps {
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
  showTagline?: boolean;
  className?: string;
}

const lockupSizes = {
  sm: { mark: 26, word: "text-base", tagline: "text-[10px]", gap: "gap-2.5" },
  md: { mark: 32, word: "text-xl", tagline: "text-[11px]", gap: "gap-3" },
  lg: { mark: 44, word: "text-3xl", tagline: "text-xs", gap: "gap-3.5" },
} as const;

export const BrandLockup = ({
  size = "md",
  inverted = false,
  showTagline = false,
  className = "",
}: BrandLockupProps) => {
  const s = lockupSizes[size];

  return (
    <span className={`inline-flex items-center ${s.gap} ${className}`}>
      <BrandMark size={s.mark} inverted={inverted} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-[-0.04em] ${s.word} ${
            inverted ? "text-white" : "text-foreground"
          }`}
        >
          {BRAND_NAME}
        </span>
        {showTagline && (
          <span
            className={`mt-1 font-sans font-medium uppercase tracking-[0.16em] ${s.tagline} ${
              inverted ? "text-white/65" : "text-subtle-foreground"
            }`}
          >
            {BRAND_TAGLINE}
          </span>
        )}
      </span>
    </span>
  );
};
