import { useQuery } from "@tanstack/react-query";

import { StatesService } from "@/services";

import { stateKeys } from "./query-keys";

export function useStates() {
  return useQuery({
    queryKey: stateKeys.lists(),
    queryFn: StatesService.getStates,
  });
}

export function useStatesByCountry(countryId: string) {
  return useQuery({
    queryKey: stateKeys.byCountry(countryId),
    queryFn: () => StatesService.getStatesByCountry(countryId),
    enabled: Boolean(countryId),
  });
}

export function useState(id: string) {
  return useQuery({
    queryKey: stateKeys.detail(id),
    queryFn: () => StatesService.getStateById(id),
    enabled: Boolean(id),
  });
}

export function useStateByCode(code: string) {
  return useQuery({
    queryKey: stateKeys.code(code),
    queryFn: () => StatesService.getStateByCode(code),
    enabled: Boolean(code),
  });
}
