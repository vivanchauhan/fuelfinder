import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PumpService } from "@/services";

import { pumpKeys } from "./query-keys";

export function useCreatePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PumpService.create,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpKeys.all,
      });
    },
  });
}

export function useUpdatePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      pump,
    }: {
      id: string;
      pump: Parameters<typeof PumpService.update>[1];
    }) => PumpService.update(id, pump),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpKeys.all,
      });
    },
  });
}

export function useDeletePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PumpService.delete,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpKeys.all,
      });
    },
  });
}
