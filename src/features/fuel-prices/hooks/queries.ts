import { useQuery } from "@tanstack/react-query";

import { PriceService } from "@/services";

import { fuelPriceKeys } from "./query-keys";

export function useCompanyFuelPrices(companyId: string, stateId: string) {
  return useQuery({
    queryKey: fuelPriceKeys.company(companyId, stateId),
    queryFn: () => PriceService.getCompanyPrices(companyId, stateId),
    enabled: Boolean(companyId && stateId),
  });
}

export function useFuelPrice(
  companyId: string,
  stateId: string,
  fuelTypeId: string,
) {
  return useQuery({
    queryKey: fuelPriceKeys.fuel(companyId, stateId, fuelTypeId),
    queryFn: () => PriceService.getFuelPrice(companyId, stateId, fuelTypeId),
    enabled: Boolean(companyId && stateId && fuelTypeId),
  });
}

export function useFuelPriceById(id: string) {
  return useQuery({
    queryKey: fuelPriceKeys.detail(id),
    queryFn: () => PriceService.getFuelPriceById(id),
    enabled: Boolean(id),
  });
}
