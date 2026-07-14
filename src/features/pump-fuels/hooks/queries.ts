import { useQuery } from "@tanstack/react-query";

import { PumpFuelService } from "@/services";

import { pumpFuelKeys } from "./query-keys";

export function usePumpFuels(pumpId: string) {
  return useQuery({
    queryKey: pumpFuelKeys.pump(pumpId),
    queryFn: () => PumpFuelService.getPumpFuels(pumpId),
    enabled: Boolean(pumpId),
  });
}

export function usePumpFuel(id: string) {
  return useQuery({
    queryKey: pumpFuelKeys.detail(id),
    queryFn: () => PumpFuelService.getPumpFuelById(id),
    enabled: Boolean(id),
  });
}
