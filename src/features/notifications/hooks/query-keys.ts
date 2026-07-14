export const notificationKeys = {
  all: ["notifications"] as const,

  user: (userId: string) => [...notificationKeys.all, "user", userId] as const,

  unread: (userId: string) =>
    [...notificationKeys.all, "unread", userId] as const,

  detail: (id: string) => [...notificationKeys.all, "detail", id] as const,
};
