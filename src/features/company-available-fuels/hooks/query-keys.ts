export const companyAvailableFuelKeys = {
  all: ["company-available-fuels"] as const,

  company: (companyId: string) =>
    [...companyAvailableFuelKeys.all, "company", companyId] as const,

  featured: (companyId: string) =>
    [...companyAvailableFuelKeys.all, "featured", companyId] as const,

  detail: (id: string) =>
    [...companyAvailableFuelKeys.all, "detail", id] as const,
};
