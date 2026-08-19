import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AdminService } from "@/services";

import { adminKeys } from "./query-keys";

export function useApprovePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pumpId: string) => AdminService.approvePump(pumpId),

    onSuccess: (_, pumpId) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(pumpId),
      });

      queryClient.invalidateQueries({
        queryKey: adminKeys.verificationList(),
      });
    },
  });
}

export function useRejectPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pumpId, notes }: { pumpId: string; notes: string }) =>
      AdminService.rejectPump(pumpId, notes),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(variables.pumpId),
      });

      queryClient.invalidateQueries({
        queryKey: adminKeys.verificationList(),
      });
    },
  });
}
