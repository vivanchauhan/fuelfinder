export const companyKeys = {
  all: ["companies"] as const,

  lists: () => [...companyKeys.all, "list"] as const,

  active: () => [...companyKeys.all, "active"] as const,

  details: () => [...companyKeys.all, "detail"] as const,

  detail: (id: string) => [...companyKeys.details(), id] as const,

  slug: (slug: string) => [...companyKeys.all, "slug", slug] as const,
};
