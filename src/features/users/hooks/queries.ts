import { useQuery } from "@tanstack/react-query";

import { UsersService } from "@/services";

import { userKeys } from "./query-keys";

export function useUsers() {
  return useQuery({
    queryKey: userKeys.lists(),
    queryFn: UsersService.getUsers,
  });
}

export function useCurrentUser() {
  return useQuery({
    queryKey: userKeys.current(),
    queryFn: UsersService.getCurrentUser,
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => UsersService.getUserById(id),
    enabled: Boolean(id),
  });
}

export function useUserByUsername(username: string) {
  return useQuery({
    queryKey: userKeys.username(username),
    queryFn: () => UsersService.getUserByUsername(username),
    enabled: Boolean(username),
  });
}

export function useUserByEmail(email: string) {
  return useQuery({
    queryKey: userKeys.email(email),
    queryFn: () => UsersService.getUserByEmail(email),
    enabled: Boolean(email),
  });
}
