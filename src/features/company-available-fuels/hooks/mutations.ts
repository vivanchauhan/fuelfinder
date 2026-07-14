import { useMutation, useQueryClient } from "@tanstack/react-query";

import { CompanyAvailableFuelService } from "@/services";

import { companyAvailableFuelKeys } from "./query-keys";

export function useAddFuelToCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: CompanyAvailableFuelService.addFuelToCompany,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: companyAvailableFuelKeys.all,
      });
    },
  });
}

export function useUpdateCompanyFuel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Parameters<
        typeof CompanyAvailableFuelService.updateCompanyFuel
      >[1];
    }) => CompanyAvailableFuelService.updateCompanyFuel(id, values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: companyAvailableFuelKeys.all,
      });
    },
  });
}

export function useRemoveFuelFromCompany() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: CompanyAvailableFuelService.removeFuelFromCompany,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: companyAvailableFuelKeys.all,
      });
    },
  });
}
