export const userKeys = {
  all: ["users"] as const,

  lists: () => [...userKeys.all, "list"] as const,

  current: () => [...userKeys.all, "current"] as const,

  details: () => [...userKeys.all, "detail"] as const,

  detail: (id: string) => [...userKeys.details(), id] as const,

  username: (username: string) =>
    [...userKeys.all, "username", username] as const,

  email: (email: string) => [...userKeys.all, "email", email] as const,
};
