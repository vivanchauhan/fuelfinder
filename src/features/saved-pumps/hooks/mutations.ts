import { useMutation, useQueryClient } from "@tanstack/react-query";

import { SavedPumpsService } from "@/services";

import { savedPumpKeys } from "./query-keys";

export function useSavePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: SavedPumpsService.savePump,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: savedPumpKeys.all,
      });
    },
  });
}

export function useUnsavePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, pumpId }: { userId: string; pumpId: string }) =>
      SavedPumpsService.unsavePump(userId, pumpId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: savedPumpKeys.all,
      });
    },
  });
}

export function useUpdateSavedPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Parameters<typeof SavedPumpsService.updateSavedPump>[1];
    }) => SavedPumpsService.updateSavedPump(id, values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: savedPumpKeys.all,
      });
    },
  });
}

export function useRemoveSavedPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: SavedPumpsService.removeSavedPump,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: savedPumpKeys.all,
      });
    },
  });
}
