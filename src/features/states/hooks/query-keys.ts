export const stateKeys = {
  all: ["states"] as const,

  lists: () => [...stateKeys.all, "list"] as const,

  byCountry: (countryId: string) =>
    [...stateKeys.all, "country", countryId] as const,

  details: () => [...stateKeys.all, "detail"] as const,

  detail: (id: string) => [...stateKeys.details(), id] as const,

  code: (code: string) => [...stateKeys.all, "code", code] as const,
};
