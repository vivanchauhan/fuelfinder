import { useQuery } from "@tanstack/react-query";

import { FuelService } from "@/services";

import { fuelTypeKeys } from "./query-keys";

export function useFuelTypes() {
  return useQuery({
    queryKey: fuelTypeKeys.lists(),
    queryFn: FuelService.getFuelTypes,
  });
}

export function usePremiumFuelTypes() {
  return useQuery({
    queryKey: fuelTypeKeys.premium(),
    queryFn: FuelService.getPremiumFuelTypes,
  });
}

export function useFuelType(id: string) {
  return useQuery({
    queryKey: fuelTypeKeys.detail(id),
    queryFn: () => FuelService.getFuelTypeById(id),
    enabled: Boolean(id),
  });
}

export function useFuelTypeBySlug(slug: string) {
  return useQuery({
    queryKey: fuelTypeKeys.slug(slug),
    queryFn: () => FuelService.getFuelTypeBySlug(slug),
    enabled: Boolean(slug),
  });
}
