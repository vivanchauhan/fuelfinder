import { useQuery } from "@tanstack/react-query";

import { ReportsService } from "@/services";

import { reportKeys } from "./query-keys";

export function usePumpReports(pumpId: string) {
  return useQuery({
    queryKey: reportKeys.pump(pumpId),
    queryFn: () => ReportsService.getPumpReports(pumpId),
    enabled: Boolean(pumpId),
  });
}

export function useUserReports(userId: string) {
  return useQuery({
    queryKey: reportKeys.user(userId),
    queryFn: () => ReportsService.getUserReports(userId),
    enabled: Boolean(userId),
  });
}

export function useReport(id: string) {
  return useQuery({
    queryKey: reportKeys.detail(id),
    queryFn: () => ReportsService.getReportById(id),
    enabled: Boolean(id),
  });
}
