import { useQuery } from "@tanstack/react-query";

import { CitiesService } from "@/services";

import { cityKeys } from "./query-keys";

export function useCities() {
  return useQuery({
    queryKey: cityKeys.lists(),
    queryFn: CitiesService.getCities,
  });
}

export function useCitiesByState(stateId: string) {
  return useQuery({
    queryKey: cityKeys.byState(stateId),
    queryFn: () => CitiesService.getCitiesByState(stateId),
    enabled: Boolean(stateId),
  });
}

export function useCitiesByCountry(countryId: string) {
  return useQuery({
    queryKey: cityKeys.byCountry(countryId),
    queryFn: () => CitiesService.getCitiesByCountry(countryId),
    enabled: Boolean(countryId),
  });
}

export function useCity(id: string) {
  return useQuery({
    queryKey: cityKeys.detail(id),
    queryFn: () => CitiesService.getCityById(id),
    enabled: Boolean(id),
  });
}
