import { useMutation, useQueryClient } from "@tanstack/react-query";

import { VerificationLogsService } from "@/services";

import { verificationLogKeys } from "./query-keys";

export function useCreateVerificationLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: VerificationLogsService.createVerificationLog,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: verificationLogKeys.all,
      });
    },
  });
}

export function useUpdateVerificationLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Parameters<
        typeof VerificationLogsService.updateVerificationLog
      >[1];
    }) => VerificationLogsService.updateVerificationLog(id, values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: verificationLogKeys.all,
      });
    },
  });
}

export function useDeleteVerificationLog() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: VerificationLogsService.deleteVerificationLog,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: verificationLogKeys.all,
      });
    },
  });
}
