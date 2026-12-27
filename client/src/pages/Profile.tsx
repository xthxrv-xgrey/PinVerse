import { AlertCircle, Hash, Mail, RefreshCw, User } from 'lucide-react';

import StateView from '@/components/StateView';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { useAuthStore } from '@/features/auth/state/auth.store';
import GoogleLoginButton from '@/features/auth/ui/GoogleLoginButton';
import LogoutAllButton from '@/features/auth/ui/LogoutAllButton';
import LogoutButton from '@/features/auth/ui/LogoutButton';

const ProfileSkeleton = () => (
  <div className="mx-auto max-w-3xl px-1 py-8 sm:py-10">
    <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-xs">
      <div className="skeleton-shimmer h-36 w-full sm:h-40" />

      <div className="relative px-6 pb-8 sm:px-8">
        <div className="skeleton-shimmer relative z-20 -mt-14 h-28 w-28 rounded-full border-4 border-surface" />

        <div className="skeleton-shimmer mt-5 h-8 w-48 rounded-lg" />
        <div className="skeleton-shimmer mt-2 h-4 w-64 rounded-md" />

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="skeleton-shimmer h-20 rounded-2xl" />
          <div className="skeleton-shimmer h-20 rounded-2xl" />
          <div className="skeleton-shimmer h-20 rounded-2xl" />
          <div className="skeleton-shimmer h-20 rounded-2xl" />
        </div>
      </div>
    </div>
  </div>
);

const Profile = () => {
  const accessToken = useAuthStore((state) => state.accessToken);

  const { data: user, isPending, isError, refetch } = useCurrentUser();

  // User is not authenticated
  if (!accessToken) {
    return (
      <StateView
        icon={User}
        title="Your profile"
        description="Sign in with Google to view your account details and manage your sessions."
        action={<GoogleLoginButton />}
      />
    );
  }

  // Loading state
  if (isPending) {
    return <ProfileSkeleton />;
  }

  // Error state
  if (isError) {
    return (
      <StateView
        icon={AlertCircle}
        tone="error"
        title="Unable to load your profile"
        description="We couldn't fetch your account information right now."
        action={
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-surface transition-opacity duration-150 hover:opacity-90"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        }
      />
    );
  }

  if (!user) return null;

  // Authenticated user
  return (
    <section className="mx-auto max-w-3xl px-1 py-6 sm:py-10">
      <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_14px_38px_rgba(20,20,22,0.06)]">
        {/* Profile Banner */}
        <div
          aria-hidden="true"
          className="relative z-0 h-32 w-full overflow-hidden bg-gradient-to-br from-[#f6e4e1] via-[#f1ece4] to-[#e9e3d8] sm:h-40"
        >
          <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-accent/10 blur-2xl" />
        </div>

        {/* Profile Content */}
        <div className="relative z-10 px-6 pb-8 sm:px-8">
          {/* Avatar */}
          <div className="relative z-20 -mt-14 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="relative z-30 flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-surface bg-secondary shadow-lg">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name || 'Profile picture'}
                  className="h-full w-full rounded-full object-cover object-center"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <User size={40} className="text-muted-foreground" />
              )}
            </div>
          </div>

          {/* User Identity */}
          <div className="mt-4">
            <h1
              className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {user.name}
            </h1>

            <p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p>
          </div>

          {/* Personal Information */}
          <div className="mt-8 border-t border-border pt-6">
            <h2
              className="text-lg font-bold tracking-tight text-foreground"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Personal Information
            </h2>

            <dl className="mt-4 grid gap-3.5 sm:grid-cols-2">
              {/* Full Name */}
              <div className="rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <User size={13} />
                  Full Name
                </dt>

                <dd className="mt-1.5 text-sm font-medium text-foreground">
                  {user.name || 'Not available'}
                </dd>
              </div>

              {/* Email Address */}
              <div className="rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Mail size={13} />
                  Email Address
                </dt>

                <dd className="mt-1.5 break-all text-sm font-medium text-foreground">
                  {user.email || 'Not available'}
                </dd>
              </div>

              {/* User ID */}
              <div className="rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Hash size={13} />
                  User ID
                </dt>

                <dd className="mt-1.5 break-all font-mono text-xs font-medium text-foreground">
                  {user._id || 'Not available'}
                </dd>
              </div>

              {/* Bio */}
              <div className="rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3.5">
                <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Bio
                </dt>

                <dd className="mt-1.5 text-sm font-medium text-foreground">
                  {user.bio || 'No bio added yet.'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Session Actions */}
          <div className="mt-8 flex flex-wrap gap-3 border-t border-border pt-6">
            <LogoutButton variant="button" />
            <LogoutAllButton variant="button" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
