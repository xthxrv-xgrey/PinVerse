export const userKeys = {
  all: ["users"] as const,
  profiles: () => [...userKeys.all, "profile"] as const,
  profile: (username: string) =>
    [...userKeys.profiles(), username.toLowerCase()] as const,
  pins: (username: string) =>
    [...userKeys.all, "pins", username.toLowerCase()] as const,
  boards: (username: string) =>
    [...userKeys.all, "boards", username.toLowerCase()] as const,
  searches: () => [...userKeys.all, "search"] as const,
  search: (q: string) => [...userKeys.searches(), q.toLowerCase()] as const,
};
