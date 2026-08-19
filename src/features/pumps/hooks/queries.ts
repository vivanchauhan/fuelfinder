import { useQuery } from "@tanstack/react-query";

import { PumpService } from "@/services";

import { pumpKeys } from "./query-keys";

export function useExplorePumps() {
  return useQuery({
    queryKey: pumpKeys.explore(),
    queryFn: PumpService.getExplorePumpCards,
  });
}

export function usePump(id: string) {
  return useQuery({
    queryKey: pumpKeys.detail(id),
    queryFn: () => PumpService.getById(id),
    enabled: Boolean(id),
  });
}

export function usePumpBySlug(slug: string) {
  return useQuery({
    queryKey: pumpKeys.slug(slug),
    queryFn: () => PumpService.getBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useMyPumps(userId: string) {
  return useQuery({
    queryKey: pumpKeys.mine(userId),
    queryFn: () => PumpService.getMyPumps(userId),
    enabled: Boolean(userId),
  });
}
export function usePumpDetails(id: string) {
  return useQuery({
    queryKey: pumpKeys.detail(id),
    queryFn: () => PumpService.getDetails(id),
    enabled: Boolean(id),
  });
}

export function useAdminPumps() {
  return useQuery({
    queryKey: [...pumpKeys.all, "admin"],
    queryFn: PumpService.getAllForAdmin,
  });
}

export function useAdminPumpsByStatus(
  status: "pending" | "approved" | "rejected",
) {
  return useQuery({
    queryKey: pumpKeys.adminStatus(status),
    queryFn: () => PumpService.getByStatus(status),
  });
}
