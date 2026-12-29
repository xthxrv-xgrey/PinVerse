import { Link, useParams, useSearchParams } from "react-router";
import axios from "axios";
import { AlertCircle, ArrowLeft, RefreshCw, UserX } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getApiErrorMessage } from "@/libs/apiError";
import { useUserProfileQuery } from "@/features/users/queries/useUserProfileQuery";
import StateView from "@/features/pins/ui/components/StateView";
import ProfileHeader from "../components/ProfileHeader";
import ProfileTabs, { type ProfileTab } from "../components/ProfileTabs";
import ProfilePinsTab from "../components/ProfilePinsTab";
import ProfileBoardsTab from "../components/ProfileBoardsTab";
import ProfileSkeleton from "../components/ProfileSkeleton";

const ProfilePage = () => {
  const { username } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const activeTab: ProfileTab =
    searchParams.get("tab") === "boards" ? "boards" : "pins";

  const handleTabChange = (tab: ProfileTab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === "boards") {
      next.set("tab", "boards");
    } else {
      next.delete("tab");
    }
    setSearchParams(next, { replace: true });
  };

  const profileQuery = useUserProfileQuery(username);
  const profile = profileQuery.data;

  if (profileQuery.isPending) {
    return <ProfileSkeleton />;
  }

  if (profileQuery.isError || !profile) {
    const isNotFound =
      axios.isAxiosError(profileQuery.error) &&
      profileQuery.error.response?.status === 404;

    if (isNotFound || !profileQuery.isError) {
      return (
        <StateView
          icon={UserX}
          title="User not found"
          description={
            username
              ? `We couldn't find an account for @${username}.`
              : "This profile doesn't exist."
          }
          action={
            <Link
              to="/"
              className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
            >
              <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
              Back home
            </Link>
          }
        />
      );
    }

    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title="Couldn't load profile"
        description={getApiErrorMessage(
          profileQuery.error,
          "Check your connection and try again.",
        )}
        action={
          <button
            type="button"
            onClick={() => void profileQuery.refetch()}
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] border border-foreground bg-foreground px-6 text-xs font-semibold uppercase tracking-[0.14em] text-background transition-colors hover:bg-accent-hover"
          >
            <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
            Try again
          </button>
        }
      />
    );
  }

  const isOwnProfile = Boolean(user && user._id === profile._id);

  return (
    <section
      aria-label={`${profile.name}'s profile`}
      className="mx-auto max-w-6xl py-6 sm:py-10"
    >
      <ProfileHeader profile={profile} isOwnProfile={isOwnProfile} />

      <ProfileTabs activeTab={activeTab} onChange={handleTabChange} />

      <div
        id={`profile-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`profile-tab-${activeTab}`}
      >
        {activeTab === "pins" ? (
          <ProfilePinsTab
            username={profile.username}
            isOwnProfile={isOwnProfile}
          />
        ) : (
          <ProfileBoardsTab
            username={profile.username}
            isOwnProfile={isOwnProfile}
          />
        )}
      </div>
    </section>
  );
};

export default ProfilePage;
