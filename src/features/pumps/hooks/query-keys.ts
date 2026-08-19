export const pumpKeys = {
  all: ["pumps"] as const,

  explore: () => [...pumpKeys.all, "explore"] as const,

  mine: (userId: string) => [...pumpKeys.all, "mine", userId] as const,

  admin: () => [...pumpKeys.all, "admin"] as const,

  adminStatus: (status: string) =>
    [...pumpKeys.admin(), "status", status] as const,

  details: () => [...pumpKeys.all, "detail"] as const,

  detail: (id: string) => [...pumpKeys.details(), id] as const,

  slug: (slug: string) => [...pumpKeys.all, "slug", slug] as const,
};
