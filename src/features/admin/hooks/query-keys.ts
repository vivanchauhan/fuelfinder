export const adminKeys = {
  all: ["admin"] as const,

  pumps: () => [...adminKeys.all, "pumps"] as const,

  pump: (id: string) => [...adminKeys.pumps(), id] as const,

  verification: () => [...adminKeys.all, "verification"] as const,

  verificationList: () => [...adminKeys.verification(), "list"] as const,
};
