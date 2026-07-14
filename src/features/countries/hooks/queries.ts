import { useQuery } from "@tanstack/react-query";

import { CountriesService } from "@/services";

import { countryKeys } from "./query-keys";

export function useCountries() {
  return useQuery({
    queryKey: countryKeys.lists(),
    queryFn: CountriesService.getCountries,
  });
}

export function useCountry(id: string) {
  return useQuery({
    queryKey: countryKeys.detail(id),
    queryFn: () => CountriesService.getCountryById(id),
    enabled: !!id,
  });
}

export function useCountryByIsoCode(isoCode: string) {
  return useQuery({
    queryKey: countryKeys.isoCode(isoCode),
    queryFn: () => CountriesService.getCountryByIsoCode(isoCode),
    enabled: !!isoCode,
  });
}
