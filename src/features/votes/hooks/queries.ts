import { useQuery } from "@tanstack/react-query";

import { FuelAvailabilityVotesService } from "@/services";

import { voteKeys } from "./query-keys";

export function useFuelVotes(pumpId: string) {
  return useQuery({
    queryKey: voteKeys.pump(pumpId),
    queryFn: () => FuelAvailabilityVotesService.getVotesByPump(pumpId),
    enabled: Boolean(pumpId),
  });
}

export function useVote(id: string) {
  return useQuery({
    queryKey: voteKeys.detail(id),
    queryFn: () => FuelAvailabilityVotesService.getVoteById(id),
    enabled: Boolean(id),
  });
}

export function useUserVote(
  userId: string,
  pumpId: string,
  fuelTypeId: string,
) {
  return useQuery({
    queryKey: voteKeys.user(userId, pumpId, fuelTypeId),
    queryFn: () =>
      FuelAvailabilityVotesService.getUserVoteForFuel(userId, pumpId, fuelTypeId),
    enabled: Boolean(userId && pumpId && fuelTypeId),
  });
}
