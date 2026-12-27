import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { useAuthStore } from '@/features/auth/state/auth.store';
import GoogleLoginButton from '@/features/auth/ui/GoogleLoginButton';
import LogoutAllButton from '@/features/auth/ui/LogoutAllButton';
import LogoutButton from '@/features/auth/ui/LogoutButton';

const Profile = () => {
  const accessToken = useAuthStore((state) => state.accessToken);

  const { data: user, isPending, isError, refetch } = useCurrentUser();

  // User is not authenticated
  if (!accessToken) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Your Profile</h1>

        <p className="text-gray-500">Sign in to view your profile.</p>

        <div className="w-full max-w-sm">
          <GoogleLoginButton />
        </div>
      </div>
    );
  }

  // Loading state
  if (isPending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-gray-500">Loading your profile...</p>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <p className="text-red-500">Unable to load your profile.</p>

        <button
          onClick={() => refetch()}
          className="rounded-lg bg-black px-5 py-2 text-white hover:bg-gray-800"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!user) return null;

  // Authenticated user
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* Profile Header */}
        <div className="bg-linear-to-r from-purple-500 to-indigo-600 px-6 py-10 text-center text-white">
          <img
            src={user.avatar.toString()}
            alt={user.name}
            className="mx-auto h-28 w-28 rounded-full border-4 border-white object-cover shadow-md"
          />

          <h1 className="mt-4 text-2xl font-bold">{user.name}</h1>

          <p className="mt-1 text-sm text-white/80">{user.email}</p>
        </div>

        {/* Profile Details */}
        <div className="space-y-6 p-6">
          <h2 className="text-xl font-semibold text-gray-800">Personal Information</h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Full Name</p>
              <p className="mt-1 font-medium text-gray-900">{user.name}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email Address</p>
              <p className="mt-1 break-all font-medium text-gray-900">{user.email}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">User ID</p>
              <p className="mt-1 break-all font-medium text-gray-900">{user._id}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Bio</p>
              <p className="mt-1 font-medium text-gray-900">{user.bio || 'No bio added yet.'}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <LogoutButton />
            <LogoutAllButton />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
