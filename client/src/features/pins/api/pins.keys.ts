export const pinsKeys = {
  all: ['pins'] as const,
  feed: () => [...pinsKeys.all, 'feed'] as const,
  searches: () => [...pinsKeys.all, 'search'] as const,
  search: (q: string) => [...pinsKeys.searches(), q] as const,
  detail: (id: string) => [...pinsKeys.all, 'detail', id] as const,
};
