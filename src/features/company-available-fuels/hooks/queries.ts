import { useQuery } from "@tanstack/react-query";

import { CompanyAvailableFuelService } from "@/services";

import { companyAvailableFuelKeys } from "./query-keys";

export function useCompanyAvailableFuels(companyId: string) {
  return useQuery({
    queryKey: companyAvailableFuelKeys.company(companyId),
    queryFn: () =>
      CompanyAvailableFuelService.getCompanyAvailableFuels(companyId),
    enabled: Boolean(companyId),
  });
}

export function useFeaturedCompanyFuels(companyId: string) {
  return useQuery({
    queryKey: companyAvailableFuelKeys.featured(companyId),
    queryFn: () =>
      CompanyAvailableFuelService.getFeaturedCompanyFuels(companyId),
    enabled: Boolean(companyId),
  });
}

export function useCompanyAvailableFuel(id: string) {
  return useQuery({
    queryKey: companyAvailableFuelKeys.detail(id),
    queryFn: () => CompanyAvailableFuelService.getCompanyAvailableFuelById(id),
    enabled: Boolean(id),
  });
}
