import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { BrandLockup } from "@/shared/components/BrandLogo";

interface StateViewProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  tone?: "default" | "error";
  action?: ReactNode;
}

const StateView = ({
  icon: Icon,
  title,
  description,
  tone = "default",
  action,
}: StateViewProps) => {
  const isError = tone === "error";

  return (
    <div
      role={isError ? "alert" : undefined}
      className="mx-auto flex min-h-[58vh] max-w-lg flex-col items-center justify-center px-4 py-12 text-center"
    >
      <div
        className={`w-full rounded-[var(--radius-control)] border bg-background px-6 py-10 sm:px-10 sm:py-12 ${
          isError
            ? "border-foreground border-t-4"
            : "border-border"
        }`}
      >
        <div className="mb-7 flex justify-center">
          <BrandLockup size="sm" />
        </div>

        <div className="mb-5 flex flex-col items-center gap-3">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-[var(--radius-control)] ${
              isError
                ? "bg-foreground text-background"
                : "border border-border bg-surface text-foreground"
            }`}
          >
            <Icon size={22} strokeWidth={1.9} aria-hidden="true" />
          </div>

          <span
            className={`text-[11px] font-semibold uppercase tracking-[0.2em] ${
              isError ? "text-foreground" : "text-subtle-foreground"
            }`}
          >
            {isError ? "Error — Please retry" : "PinVerse Gallery"}
          </span>
        </div>

        <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-foreground sm:text-[28px]">
          {title}
        </h2>

        {description && (
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
            {description}
          </p>
        )}

        {action && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {action}
          </div>
        )}
      </div>
    </div>
  );
};

export default StateView;
