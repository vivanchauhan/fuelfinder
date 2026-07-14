import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ReportsService } from "@/services";

import { reportKeys } from "./query-keys";

export function useCreateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ReportsService.createReport,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: reportKeys.all,
      });
    },
  });
}

export function useUpdateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Parameters<typeof ReportsService.updateReport>[1];
    }) => ReportsService.updateReport(id, values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: reportKeys.all,
      });
    },
  });
}

export function useDeleteReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ReportsService.deleteReport,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: reportKeys.all,
      });
    },
  });
}
