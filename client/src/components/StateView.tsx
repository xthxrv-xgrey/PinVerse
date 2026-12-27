import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface StateViewProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  tone?: 'default' | 'error';
  action?: ReactNode;
}

const StateView = ({
  icon: Icon,
  title,
  description,
  tone = 'default',
  action,
}: StateViewProps) => {
  return (
    <div className="mx-auto flex min-h-[52vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div
        className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border ${
          tone === 'error'
            ? 'border-destructive/20 bg-accent-soft text-destructive'
            : 'border-border bg-surface text-muted-foreground shadow-xs'
        }`}
      >
        <Icon size={24} strokeWidth={1.8} />
      </div>

      <h2
        className="text-2xl font-bold tracking-tight text-foreground sm:text-[26px]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {title}
      </h2>

      {description && (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          {description}
        </p>
      )}

      {action && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{action}</div>
      )}
    </div>
  );
};

export default StateView;
