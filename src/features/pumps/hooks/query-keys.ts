export const pumpKeys = {
  all: ["pumps"] as const,

  explore: () => [...pumpKeys.all, "explore"] as const,

  mine: (userId: string) => [...pumpKeys.all, "mine", userId] as const,

  details: () => [...pumpKeys.all, "detail"] as const,

  detail: (id: string) => [...pumpKeys.details(), id] as const,

  fullDetails: (id: string) => [...pumpKeys.all, "full-detail", id] as const,

  slug: (slug: string) => [...pumpKeys.all, "slug", slug] as const,
};
