import { Link } from "react-router";
import { CircleUserRound, Pencil } from "lucide-react";
import type { PublicUser } from "@/features/users/api/users.api";

interface ProfileHeaderProps {
  profile: PublicUser;
  isOwnProfile: boolean;
}

const ProfileHeader = ({ profile, isOwnProfile }: ProfileHeaderProps) => {
  return (
    <header className="flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border border-foreground bg-surface sm:h-24 sm:w-24">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt={`${profile.name}'s avatar`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-foreground">
              <CircleUserRound size={44} strokeWidth={1.5} aria-hidden="true" />
            </span>
          )}
        </div>

        <div className="min-w-0">
          <h1 className="truncate font-display text-3xl font-extrabold tracking-[-0.04em] text-foreground sm:text-4xl">
            {profile.name}
          </h1>
          <p className="mt-1 text-sm font-medium text-muted-foreground">
            @{profile.username}
          </p>
          {profile.bio && (
            <p className="mt-3 max-w-xl whitespace-pre-line text-sm leading-6 text-foreground/85">
              {profile.bio}
            </p>
          )}
        </div>
      </div>

      {isOwnProfile && (
        <Link
          to="/settings"
          className="inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background"
        >
          <Pencil size={14} strokeWidth={2} aria-hidden="true" />
          Edit profile
        </Link>
      )}
    </header>
  );
};

export default ProfileHeader;
