export const photoKeys = {
  all: ["photos"] as const,

  pump: (pumpId: string) => [...photoKeys.all, "pump", pumpId] as const,

  cover: (pumpId: string) => [...photoKeys.all, "cover", pumpId] as const,

  detail: (id: string) => [...photoKeys.all, "detail", id] as const,
};
