export const fuelTypeKeys = {
  all: ["fuel-types"] as const,

  lists: () => [...fuelTypeKeys.all, "list"] as const,

  premium: () => [...fuelTypeKeys.all, "premium"] as const,

  details: () => [...fuelTypeKeys.all, "detail"] as const,

  detail: (id: string) => [...fuelTypeKeys.details(), id] as const,

  slug: (slug: string) => [...fuelTypeKeys.all, "slug", slug] as const,
};
