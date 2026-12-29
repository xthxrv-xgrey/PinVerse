import PinGridSkeleton from "@/features/pins/ui/components/PinGridSkeleton";

const ProfileSkeleton = () => {
  return (
    <div
      aria-label="Loading profile"
      aria-busy="true"
      className="mx-auto max-w-6xl py-6 sm:py-10"
    >
      <div className="flex flex-col items-start gap-5 border-b border-border pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="skeleton-shimmer h-20 w-20 shrink-0 rounded-full border border-border sm:h-24 sm:w-24" />
          <div className="space-y-2.5">
            <div className="skeleton-shimmer h-7 w-44 rounded-[var(--radius-control)] sm:h-8 sm:w-56" />
            <div className="skeleton-shimmer h-4 w-28 rounded-[var(--radius-control)]" />
            <div className="skeleton-shimmer h-4 w-60 max-w-[60vw] rounded-[var(--radius-control)]" />
          </div>
        </div>
        <div className="skeleton-shimmer h-10 w-32 rounded-[var(--radius-control)]" />
      </div>

      <div className="mt-6 flex gap-2 border-b border-border pb-4">
        <div className="skeleton-shimmer h-10 w-24 rounded-[var(--radius-control)]" />
        <div className="skeleton-shimmer h-10 w-24 rounded-[var(--radius-control)]" />
      </div>

      <div className="mt-4">
        <PinGridSkeleton count={10} />
      </div>
    </div>
  );
};

export default ProfileSkeleton;
