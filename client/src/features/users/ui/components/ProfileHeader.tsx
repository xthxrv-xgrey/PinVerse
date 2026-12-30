import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import {
  CircleUserRound,
  Pencil,
  Settings,
  Share2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getApiErrorMessage } from "@/libs/apiError";
import type { PublicUser } from "@/features/users/api/users.api";
import { useToggleFollowMutation } from "@/features/users/queries/useUserMutations";
import ShareModal from "@/shared/components/ShareModal";
import FollowListDialog from "./FollowListDialog";

interface ProfileHeaderProps {
  profile: PublicUser;
  isOwnProfile: boolean;
}

const ProfileHeader = ({ profile, isOwnProfile }: ProfileHeaderProps) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const toggleFollow = useToggleFollowMutation(profile.username);
  const [openList, setOpenList] = useState<"followers" | "following" | null>(
    null,
  );
  const [shareOpen, setShareOpen] = useState(false);

  const followerCount = profile.followerCount ?? 0;
  const followingCount = profile.followingCount ?? 0;
  const followedByMe = Boolean(profile.followedByMe);

  const handleFollowClick = async () => {
    if (!isAuthenticated) {
      toast.info("Please sign in to follow users.", {
        action: {
          label: "Sign in",
          onClick: () => navigate("/login"),
        },
      });
      return;
    }

    try {
      await toggleFollow.mutateAsync(!followedByMe);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Couldn't update follow status. Try again."),
      );
    }
  };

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
          <div className="mt-2.5 flex items-center gap-4 text-xs text-muted-foreground">
            <button
              type="button"
              onClick={() => setOpenList("followers")}
              className="transition-colors hover:text-foreground hover:underline"
            >
              <strong className="font-semibold tabular-nums text-foreground">
                {followerCount}
              </strong>{" "}
              {followerCount === 1 ? "follower" : "followers"}
            </button>
            <button
              type="button"
              onClick={() => setOpenList("following")}
              className="transition-colors hover:text-foreground hover:underline"
            >
              <strong className="font-semibold tabular-nums text-foreground">
                {followingCount}
              </strong>{" "}
              following
            </button>
          </div>
          {profile.bio && (
            <p className="mt-3 max-w-xl whitespace-pre-line text-sm leading-6 text-foreground/85">
              {profile.bio}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex h-11 w-fit shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background md:h-10"
        >
          <Share2 size={14} strokeWidth={2} aria-hidden="true" />
          Share
        </button>

        {isOwnProfile ? (
          <>
            <Link
              to="/settings"
              className="inline-flex h-11 w-fit shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background md:h-10"
            >
              <Pencil size={14} strokeWidth={2} aria-hidden="true" />
              Edit profile
            </Link>
            <Link
              to="/settings"
              aria-label="Settings"
              className="inline-flex h-11 w-fit shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-border bg-background px-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground hover:bg-surface md:hidden"
            >
              <Settings size={15} strokeWidth={1.9} aria-hidden="true" />
              Settings
            </Link>
          </>
        ) : (
          <button
            type="button"
            onClick={() => void handleFollowClick()}
            aria-pressed={followedByMe}
            className={
              followedByMe
                ? "inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-background px-4 text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-foreground hover:text-background"
                : "inline-flex h-10 w-fit shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-4 text-xs font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-accent-hover"
            }
          >
            {followedByMe ? (
              <>
                <UserCheck size={14} strokeWidth={2} aria-hidden="true" />
                Following
              </>
            ) : (
              <>
                <UserPlus size={14} strokeWidth={2} aria-hidden="true" />
                Follow
              </>
            )}
          </button>
        )}
      </div>

      {openList && (
        <FollowListDialog
          open
          username={profile.username}
          kind={openList}
          onClose={() => setOpenList(null)}
        />
      )}

      <ShareModal
        open={shareOpen}
        url={`${window.location.origin}/u/${encodeURIComponent(profile.username)}`}
        title={`${profile.name} (@${profile.username}) on PinVerse`}
        text={`Check out ${profile.name} (@${profile.username}) on PinVerse`}
        qrUsername={profile.username}
        onClose={() => setShareOpen(false)}
      />
    </header>
  );
};

export default ProfileHeader;
