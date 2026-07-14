import { useQuery } from "@tanstack/react-query";

import { FuelCategoryService } from "@/services";

import { fuelCategoryKeys } from "./query-keys";

export function useFuelCategories() {
  return useQuery({
    queryKey: fuelCategoryKeys.lists(),
    queryFn: FuelCategoryService.getFuelCategories,
  });
}

export function useFuelCategory(id: string) {
  return useQuery({
    queryKey: fuelCategoryKeys.detail(id),
    queryFn: () => FuelCategoryService.getFuelCategoryById(id),
    enabled: Boolean(id),
  });
}

export function useFuelCategoryBySlug(slug: string) {
  return useQuery({
    queryKey: fuelCategoryKeys.slug(slug),
    queryFn: () => FuelCategoryService.getFuelCategoryBySlug(slug),
    enabled: Boolean(slug),
  });
}
