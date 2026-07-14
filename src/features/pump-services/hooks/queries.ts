import { useQuery } from "@tanstack/react-query";

import { PumpAmenityService } from "@/services";

import { pumpAmenityKeys } from "./query-keys";

export function usePumpAmenities(pumpId: string) {
  return useQuery({
    queryKey: pumpAmenityKeys.pump(pumpId),
    queryFn: () => PumpAmenityService.getPumpAmenities(pumpId),
    enabled: Boolean(pumpId),
  });
}

export function usePumpAmenity(id: string) {
  return useQuery({
    queryKey: pumpAmenityKeys.detail(id),
    queryFn: () => PumpAmenityService.getPumpAmenityById(id),
    enabled: Boolean(id),
  });
}
