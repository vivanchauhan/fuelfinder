import { useMutation, useQueryClient } from "@tanstack/react-query";

import { FuelAvailabilityVotesService } from "@/services";

import { voteKeys } from "./query-keys";

export function useVoteForFuel() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: FuelAvailabilityVotesService.createVote,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: voteKeys.all,
      });
    },
  });
}

export function useUpdateVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      values,
    }: {
      id: string;
      values: Parameters<typeof FuelAvailabilityVotesService.updateVote>[1];
    }) => FuelAvailabilityVotesService.updateVote(id, values),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: voteKeys.all,
      });
    },
  });
}

export function useRemoveVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: FuelAvailabilityVotesService.removeVote,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: voteKeys.all,
      });
    },
  });
}

export function useRemoveUserVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      pumpId,
      fuelTypeId,
    }: {
      userId: string;
      pumpId: string;
      fuelTypeId: string;
    }) =>
      FuelAvailabilityVotesService.removeVoteByUser(userId, pumpId, fuelTypeId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: voteKeys.all,
      });
    },
  });
}
