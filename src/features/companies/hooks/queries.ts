import { useQuery } from "@tanstack/react-query";

import { CompanyService } from "@/services";

import { companyKeys } from "./query-keys";

export function useCompanies() {
  return useQuery({
    queryKey: companyKeys.lists(),
    queryFn: CompanyService.getAll,
  });
}

export function useActiveCompanies() {
  return useQuery({
    queryKey: companyKeys.active(),
    queryFn: CompanyService.getActive,
  });
}

export function useCompany(id: string) {
  return useQuery({
    queryKey: companyKeys.detail(id),
    queryFn: () => CompanyService.getById(id),
    enabled: Boolean(id),
  });
}

export function useCompanyBySlug(slug: string) {
  return useQuery({
    queryKey: companyKeys.slug(slug),
    queryFn: () => CompanyService.getBySlug(slug),
    enabled: Boolean(slug),
  });
}
