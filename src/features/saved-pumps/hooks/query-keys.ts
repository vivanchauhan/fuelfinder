export const savedPumpKeys = {
  all: ["saved-pumps"] as const,

  lists: () => [...savedPumpKeys.all, "list"] as const,

  user: (userId: string) => [...savedPumpKeys.all, "user", userId] as const,

  detail: (id: string) => [...savedPumpKeys.all, "detail", id] as const,

  status: (userId: string, pumpId: string) =>
    [...savedPumpKeys.all, "status", userId, pumpId] as const,
};
