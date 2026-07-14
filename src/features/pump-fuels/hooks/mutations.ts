import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PumpFuelService } from "@/services";

import { pumpFuelKeys } from "./query-keys";

export function useAddFuelToPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PumpFuelService.addFuelToPump,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpFuelKeys.all,
      });
    },
  });
}

export function useUpdatePumpFuel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Parameters<typeof PumpFuelService.updatePumpFuel>[1];
    }) => PumpFuelService.updatePumpFuel(id, values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpFuelKeys.all,
      });
    },
  });
}

export function useRemoveFuelFromPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PumpFuelService.removeFuelFromPump,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpFuelKeys.all,
      });
    },
  });
}
