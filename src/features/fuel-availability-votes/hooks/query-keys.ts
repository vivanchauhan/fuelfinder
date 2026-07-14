export const fuelAvailabilityVoteKeys = {
  all: ["fuel-availability-votes"] as const,

  pump: (pumpId: string) =>
    [...fuelAvailabilityVoteKeys.all, "pump", pumpId] as const,

  detail: (id: string) =>
    [...fuelAvailabilityVoteKeys.all, "detail", id] as const,

  userVote: (userId: string, pumpId: string, fuelTypeId: string) =>
    [
      ...fuelAvailabilityVoteKeys.all,
      "user",
      userId,
      pumpId,
      fuelTypeId,
    ] as const,
};
