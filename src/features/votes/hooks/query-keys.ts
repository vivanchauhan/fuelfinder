export const voteKeys = {
  all: ["fuel-availability-votes"] as const,

  pump: (pumpId: string) => [...voteKeys.all, "pump", pumpId] as const,

  detail: (id: string) => [...voteKeys.all, "detail", id] as const,

  user: (userId: string, pumpId: string, fuelTypeId: string) =>
    [...voteKeys.all, "user", userId, pumpId, fuelTypeId] as const,
};
