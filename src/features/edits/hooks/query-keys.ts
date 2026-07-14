export const editKeys = {
  all: ["edits"] as const,

  lists: () => [...editKeys.all, "list"] as const,

  pending: () => [...editKeys.all, "pending"] as const,

  pump: (pumpId: string) => [...editKeys.all, "pump", pumpId] as const,

  user: (userId: string) => [...editKeys.all, "user", userId] as const,

  details: () => [...editKeys.all, "detail"] as const,

  detail: (id: string) => [...editKeys.details(), id] as const,
};
