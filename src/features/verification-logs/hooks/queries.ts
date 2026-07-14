import { useQuery } from "@tanstack/react-query";

import { VerificationLogsService } from "@/services";

import { verificationLogKeys } from "./query-keys";

export function useVerificationLogs() {
  return useQuery({
    queryKey: verificationLogKeys.lists(),
    queryFn: VerificationLogsService.getVerificationLogs,
  });
}

export function usePumpVerificationLogs(pumpId: string) {
  return useQuery({
    queryKey: verificationLogKeys.pump(pumpId),
    queryFn: () => VerificationLogsService.getPumpVerificationLogs(pumpId),
    enabled: Boolean(pumpId),
  });
}

export function useAdminVerificationLogs(adminId: string) {
  return useQuery({
    queryKey: verificationLogKeys.admin(adminId),
    queryFn: () => VerificationLogsService.getAdminVerificationLogs(adminId),
    enabled: Boolean(adminId),
  });
}

export function useVerificationLog(id: string) {
  return useQuery({
    queryKey: verificationLogKeys.detail(id),
    queryFn: () => VerificationLogsService.getVerificationLogById(id),
    enabled: Boolean(id),
  });
}
