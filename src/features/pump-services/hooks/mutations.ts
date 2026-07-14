import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PumpAmenityService } from "@/services";

import { pumpAmenityKeys } from "./query-keys";

export function useAddAmenityToPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PumpAmenityService.addAmenityToPump,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpAmenityKeys.all,
      });
    },
  });
}

export function useUpdatePumpAmenity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Parameters<typeof PumpAmenityService.updatePumpAmenity>[1];
    }) => PumpAmenityService.updatePumpAmenity(id, values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpAmenityKeys.all,
      });
    },
  });
}

export function useRemoveAmenityFromPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PumpAmenityService.removeAmenityFromPump,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpAmenityKeys.all,
      });
    },
  });
}
