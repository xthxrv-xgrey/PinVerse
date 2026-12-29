export const boardKeys = {
  all: ["boards"] as const,
  mine: () => [...boardKeys.all, "mine"] as const,
  mineForPin: (pinId: string) => [...boardKeys.mine(), pinId] as const,
  details: () => [...boardKeys.all, "detail"] as const,
  detail: (id: string) => [...boardKeys.details(), id] as const,
  pins: (id: string) => [...boardKeys.all, "pins", id] as const,
};
