export const cityKeys = {
  all: ["cities"] as const,

  lists: () => [...cityKeys.all, "list"] as const,

  byState: (stateId: string) => [...cityKeys.all, "state", stateId] as const,

  byCountry: (countryId: string) =>
    [...cityKeys.all, "country", countryId] as const,

  details: () => [...cityKeys.all, "detail"] as const,

  detail: (id: string) => [...cityKeys.details(), id] as const,
};
