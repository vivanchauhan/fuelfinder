export const queryKeys = {
  companies: ["companies"] as const,

  pumps: ["pumps"] as const,

  pump: (slug: string) => ["pump", slug] as const,

  myPumps: (userId: string) => ["my-pumps", userId] as const,
};
