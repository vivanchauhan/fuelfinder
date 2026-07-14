export const pumpAmenityKeys = {
  all: ["pump-services"] as const,

  pump: (pumpId: string) => [...pumpAmenityKeys.all, "pump", pumpId] as const,

  detail: (id: string) => [...pumpAmenityKeys.all, "detail", id] as const,
};
