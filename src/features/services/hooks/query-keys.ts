export const serviceKeys = {
  all: ["services"] as const,

  lists: () => [...serviceKeys.all, "list"] as const,

  category: (category: string) =>
    [...serviceKeys.all, "category", category] as const,

  details: () => [...serviceKeys.all, "detail"] as const,

  detail: (id: string) => [...serviceKeys.details(), id] as const,

  slug: (slug: string) => [...serviceKeys.all, "slug", slug] as const,
};
