import { useQuery } from "@tanstack/react-query";

import { SavedPumpsService } from "@/services";

import { savedPumpKeys } from "./query-keys";

export function useSavedPumps(userId: string) {
  return useQuery({
    queryKey: savedPumpKeys.user(userId),
    queryFn: () => SavedPumpsService.getSavedPumps(userId),
    enabled: Boolean(userId),
  });
}

export function useSavedPump(id: string) {
  return useQuery({
    queryKey: savedPumpKeys.detail(id),
    queryFn: () => SavedPumpsService.getSavedPumpById(id),
    enabled: Boolean(id),
  });
}

export function useIsPumpSaved(userId: string, pumpId: string) {
  return useQuery({
    queryKey: savedPumpKeys.status(userId, pumpId),
    queryFn: () => SavedPumpsService.isPumpSaved(userId, pumpId),
    enabled: Boolean(userId && pumpId),
  });
}
