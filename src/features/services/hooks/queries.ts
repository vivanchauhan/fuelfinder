import { useQuery } from "@tanstack/react-query";

import { ServiceService } from "@/services";

import { serviceKeys } from "./query-keys";

export function useServices() {
  return useQuery({
    queryKey: serviceKeys.lists(),
    queryFn: ServiceService.getServices,
  });
}

export function useService(id: string) {
  return useQuery({
    queryKey: serviceKeys.detail(id),
    queryFn: () => ServiceService.getServiceById(id),
    enabled: Boolean(id),
  });
}

export function useServiceBySlug(slug: string) {
  return useQuery({
    queryKey: serviceKeys.slug(slug),
    queryFn: () => ServiceService.getServiceBySlug(slug),
    enabled: Boolean(slug),
  });
}

export function useServicesByCategory(category: string) {
  return useQuery({
    queryKey: serviceKeys.category(category),
    queryFn: () => ServiceService.getServicesByCategory(category),
    enabled: Boolean(category),
  });
}
