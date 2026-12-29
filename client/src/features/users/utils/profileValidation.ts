export const PROFILE_LIMITS = {
  nameMax: 60,
  bioMax: 160,
  usernameMin: 3,
  usernameMax: 30,
} as const;

const RESERVED_USERNAMES = new Set(["me", "admin"]);
const USERNAME_PATTERN = /^[a-z0-9_]+$/;

export interface ProfileFieldErrors {
  name?: string;
  bio?: string;
  username?: string;
}

export function validateProfileFields(values: {
  name: string;
  bio: string;
  username: string;
}): ProfileFieldErrors {
  const errors: ProfileFieldErrors = {};

  const name = values.name.trim();
  if (name.length === 0) {
    errors.name = "Name cannot be empty";
  } else if (name.length > PROFILE_LIMITS.nameMax) {
    errors.name = `Name must be at most ${PROFILE_LIMITS.nameMax} characters`;
  }

  const bio = values.bio.trim();
  if (bio.length > PROFILE_LIMITS.bioMax) {
    errors.bio = `Bio must be at most ${PROFILE_LIMITS.bioMax} characters`;
  }

  const username = values.username.trim().toLowerCase();
  if (username.length < PROFILE_LIMITS.usernameMin) {
    errors.username = `Username must be at least ${PROFILE_LIMITS.usernameMin} characters`;
  } else if (username.length > PROFILE_LIMITS.usernameMax) {
    errors.username = `Username must be at most ${PROFILE_LIMITS.usernameMax} characters`;
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username = "Use only letters, numbers and _";
  } else if (RESERVED_USERNAMES.has(username)) {
    errors.username = "This username is reserved";
  }

  return errors;
}
