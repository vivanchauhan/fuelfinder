export const countryKeys = {
  all: ["countries"] as const,

  lists: () => [...countryKeys.all, "list"] as const,

  details: () => [...countryKeys.all, "detail"] as const,

  detail: (id: string) => [...countryKeys.details(), id] as const,

  isoCode: (isoCode: string) => [...countryKeys.all, "iso", isoCode] as const,
};
