import { useQuery } from "@tanstack/react-query";

import { FuelTypeService } from "@/services";

import { fuelTypeKeys } from "./query-keys";

export function useFuelTypes() {
  return useQuery({
    queryKey: fuelTypeKeys.lists(),
    queryFn: FuelTypeService.getFuelTypes,
  });
}

export function usePremiumFuelTypes() {
  return useQuery({
    queryKey: fuelTypeKeys.premium(),
    queryFn: FuelTypeService.getPremiumFuelTypes,
  });
}

export function useFuelType(id: string) {
  return useQuery({
    queryKey: fuelTypeKeys.detail(id),
    queryFn: () => FuelTypeService.getFuelTypeById(id),
    enabled: Boolean(id),
  });
}

export function useFuelTypeBySlug(slug: string) {
  return useQuery({
    queryKey: fuelTypeKeys.slug(slug),
    queryFn: () => FuelTypeService.getFuelTypeBySlug(slug),
    enabled: Boolean(slug),
  });
}
