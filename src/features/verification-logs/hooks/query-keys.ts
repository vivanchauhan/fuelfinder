export const verificationLogKeys = {
  all: ["verification-logs"] as const,

  lists: () => [...verificationLogKeys.all, "list"] as const,

  pump: (pumpId: string) =>
    [...verificationLogKeys.all, "pump", pumpId] as const,

  admin: (adminId: string) =>
    [...verificationLogKeys.all, "admin", adminId] as const,

  details: () => [...verificationLogKeys.all, "detail"] as const,

  detail: (id: string) => [...verificationLogKeys.details(), id] as const,
};
