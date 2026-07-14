import { useQuery } from "@tanstack/react-query";

import { NotificationsService } from "@/services";

import { notificationKeys } from "./query-keys";

export function useNotifications(userId: string) {
  return useQuery({
    queryKey: notificationKeys.user(userId),
    queryFn: () => NotificationsService.getNotifications(userId),
    enabled: Boolean(userId),
  });
}

export function useUnreadNotifications(userId: string) {
  return useQuery({
    queryKey: notificationKeys.unread(userId),
    queryFn: () => NotificationsService.getUnreadNotifications(userId),
    enabled: Boolean(userId),
  });
}

export function useNotification(id: string) {
  return useQuery({
    queryKey: notificationKeys.detail(id),
    queryFn: () => NotificationsService.getNotificationById(id),
    enabled: Boolean(id),
  });
}
