export const fuelCategoryKeys = {
  all: ["fuel-categories"] as const,

  lists: () => [...fuelCategoryKeys.all, "list"] as const,

  details: () => [...fuelCategoryKeys.all, "detail"] as const,

  detail: (id: string) => [...fuelCategoryKeys.details(), id] as const,

  slug: (slug: string) => [...fuelCategoryKeys.all, "slug", slug] as const,
};
