export const reportKeys = {
  all: ["reports"] as const,

  pump: (pumpId: string) => [...reportKeys.all, "pump", pumpId] as const,

  user: (userId: string) => [...reportKeys.all, "user", userId] as const,

  detail: (id: string) => [...reportKeys.all, "detail", id] as const,
};
