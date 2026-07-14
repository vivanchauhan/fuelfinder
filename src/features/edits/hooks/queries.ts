import { useQuery } from "@tanstack/react-query";

import { EditsService } from "@/services";

import { editKeys } from "./query-keys";

export function useEdits() {
  return useQuery({
    queryKey: editKeys.lists(),
    queryFn: EditsService.getEdits,
  });
}

export function usePendingEdits() {
  return useQuery({
    queryKey: editKeys.pending(),
    queryFn: EditsService.getPendingEdits,
  });
}

export function usePumpEdits(pumpId: string) {
  return useQuery({
    queryKey: editKeys.pump(pumpId),
    queryFn: () => EditsService.getPumpEdits(pumpId),
    enabled: Boolean(pumpId),
  });
}

export function useUserEdits(userId: string) {
  return useQuery({
    queryKey: editKeys.user(userId),
    queryFn: () => EditsService.getUserEdits(userId),
    enabled: Boolean(userId),
  });
}

export function useEdit(id: string) {
  return useQuery({
    queryKey: editKeys.detail(id),
    queryFn: () => EditsService.getEditById(id),
    enabled: Boolean(id),
  });
}
