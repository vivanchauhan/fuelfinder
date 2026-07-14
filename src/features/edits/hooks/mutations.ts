import { useMutation, useQueryClient } from "@tanstack/react-query";

import { EditsService } from "@/services";

import { editKeys } from "./query-keys";

export function useCreateEdit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: EditsService.createEdit,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: editKeys.all,
      });
    },
  });
}

export function useUpdateEdit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Parameters<typeof EditsService.updateEdit>[1];
    }) => EditsService.updateEdit(id, values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: editKeys.all,
      });
    },
  });
}

export function useApproveEdit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reviewerId }: { id: string; reviewerId: string }) =>
      EditsService.approveEdit(id, reviewerId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: editKeys.all,
      });
    },
  });
}

export function useRejectEdit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reviewerId }: { id: string; reviewerId: string }) =>
      EditsService.rejectEdit(id, reviewerId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: editKeys.all,
      });
    },
  });
}

export function useDeleteEdit() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: EditsService.deleteEdit,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: editKeys.all,
      });
    },
  });
}
