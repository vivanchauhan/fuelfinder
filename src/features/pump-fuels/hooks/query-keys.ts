export const pumpFuelKeys = {
  all: ["pump-fuels"] as const,

  pump: (pumpId: string) => [...pumpFuelKeys.all, "pump", pumpId] as const,

  detail: (id: string) => [...pumpFuelKeys.all, "detail", id] as const,
};
