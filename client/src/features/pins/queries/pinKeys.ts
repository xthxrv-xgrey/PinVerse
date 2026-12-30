export const pinKeys = {
  all: ["pins"] as const,
  feeds: () => [...pinKeys.all, "feed"] as const,
  feed: (scope: string) => [...pinKeys.feeds(), scope] as const,
  details: () => [...pinKeys.all, "detail"] as const,
  detail: (id: string) => [...pinKeys.details(), id] as const,
  similars: () => [...pinKeys.all, "similar"] as const,
  similar: (id: string) => [...pinKeys.similars(), id] as const,
  searches: () => [...pinKeys.all, "search"] as const,
  search: (q: string) => [...pinKeys.searches(), q.toLowerCase()] as const,
  comments: (pinId: string) => [...pinKeys.all, "comments", pinId] as const,
};
