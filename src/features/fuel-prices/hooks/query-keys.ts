export const fuelPriceKeys = {
  all: ["fuel-prices"] as const,

  company: (companyId: string, stateId: string) =>
    [...fuelPriceKeys.all, "company", companyId, stateId] as const,

  detail: (id: string) => [...fuelPriceKeys.all, "detail", id] as const,

  fuel: (companyId: string, stateId: string, fuelTypeId: string) =>
    [...fuelPriceKeys.all, "fuel", companyId, stateId, fuelTypeId] as const,
};
