import { useQuery } from "@tanstack/react-query";

import { FuelAvailabilityVotesService } from "@/services";

import { fuelAvailabilityVoteKeys } from "./query-keys";

export function useVotesByPump(pumpId: string) {
  return useQuery({
    queryKey: fuelAvailabilityVoteKeys.pump(pumpId),
    queryFn: () => FuelAvailabilityVotesService.getVotesByPump(pumpId),
    enabled: Boolean(pumpId),
  });
}

export function useVote(id: string) {
  return useQuery({
    queryKey: fuelAvailabilityVoteKeys.detail(id),
    queryFn: () => FuelAvailabilityVotesService.getVoteById(id),
    enabled: Boolean(id),
  });
}

export function useUserVoteForFuel(
  userId: string,
  pumpId: string,
  fuelTypeId: string,
) {
  return useQuery({
    queryKey: fuelAvailabilityVoteKeys.userVote(userId, pumpId, fuelTypeId),
    queryFn: () =>
      FuelAvailabilityVotesService.getUserVoteForFuel(
        userId,
        pumpId,
        fuelTypeId,
      ),
    enabled: Boolean(userId) && Boolean(pumpId) && Boolean(fuelTypeId),
  });
}
