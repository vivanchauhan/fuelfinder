"use client";

import { Droplet, ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";

import {
  getEthanolBadgeLabel,
  isEthanolFreePetrol,
} from "@/lib/utils/fuel-badges";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useFuelVotes } from "@/features/votes/hooks/queries";
import { useCompanyFuelPrices } from "@/features/fuel-prices/hooks/queries";
import {
  useUpdateVote,
  useVoteForFuel,
} from "@/features/votes/hooks/mutations";

interface FuelItem {
  id: string;
  name: string;
  slug?: string;
  badgeColor?: string;
  ethanolPercentage?: number | null;
  octaneRating?: number | null;
}

interface FuelAvailabilityVotesProps {
  pumpId: string;
  companyId?: string | null;
  stateId?: string | null;
  fuels: FuelItem[];
}

export function FuelAvailabilityVotes({
  pumpId,
  companyId,
  stateId,
  fuels,
}: FuelAvailabilityVotesProps) {
  const { user, isAuthenticated } = useAuth();
  const { data: votes = [] } = useFuelVotes(pumpId);
  const { data: prices = [] } = useCompanyFuelPrices(
    companyId ?? "",
    stateId ?? "",
  );

  const latestPriceByFuel = new Map<string, number>();
  for (const row of prices) {
    if (!latestPriceByFuel.has(row.fuel_type_id)) {
      latestPriceByFuel.set(row.fuel_type_id, Number(row.price));
    }
  }

  const createVote = useVoteForFuel();
  const updateVote = useUpdateVote();

  const isPending = createVote.isPending || updateVote.isPending;

  function handleVote(
    fuelTypeId: string,
    voteValue: "available" | "unavailable",
  ) {
    if (!isAuthenticated || !user) {
      toast.error("Please sign in to vote on fuel availability.");
      return;
    }

    const existing = votes.find(
      (vote) => vote.user_id === user.id && vote.fuel_type_id === fuelTypeId,
    );

    if (existing) {
      updateVote.mutate(
        { id: existing.id, values: { vote: voteValue } },
        {
          onSuccess: () => toast.success("Vote updated."),
          onError: (err) =>
            toast.error(
              err instanceof Error ? err.message : "Failed to update vote.",
            ),
        },
      );
      return;
    }

    createVote.mutate(
      {
        pump_id: pumpId,
        fuel_type_id: fuelTypeId,
        user_id: user.id,
        vote: voteValue,
      },
      {
        onSuccess: () => toast.success("Thanks for your report!"),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Failed to submit vote.",
          ),
      },
    );
  }

  if (!fuels.length) {
    return (
      <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-center text-sm text-muted-foreground">
        No fuel information available yet.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {fuels.map((fuel) => {
        const fuelVotes = votes.filter((vote) => vote.fuel_type_id === fuel.id);
        const availableCount = fuelVotes.filter(
          (vote) => vote.vote === "available",
        ).length;
        const unavailableCount = fuelVotes.filter(
          (vote) => vote.vote === "unavailable",
        ).length;
        const totalVotes = availableCount + unavailableCount;
        const availabilityPct =
          totalVotes > 0 ? Math.round((availableCount / totalVotes) * 100) : null;
        const myVote = user
          ? fuelVotes.find((vote) => vote.user_id === user.id)?.vote
          : undefined;
        const fuelPrice = latestPriceByFuel.get(fuel.id);
        const ethanolFree = isEthanolFreePetrol(fuel);
        const ethanolLabel = getEthanolBadgeLabel(fuel);

        const statusLabel =
          availabilityPct === null
            ? "No reports"
            : availabilityPct >= 60
              ? "Likely available"
              : availabilityPct <= 40
                ? "Low / out"
                : "Mixed reports";

        const statusClass =
          availabilityPct === null
            ? "bg-muted text-muted-foreground"
            : availabilityPct >= 60
              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              : availabilityPct <= 40
                ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                : "bg-amber-500/15 text-amber-600 dark:text-amber-400";

        return (
          <div
            key={fuel.id}
            className="flex flex-col justify-between gap-4 rounded-xl border bg-background p-4 transition-colors hover:border-primary/40"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                  style={
                    fuel.badgeColor
                      ? {
                          backgroundColor: `${fuel.badgeColor}20`,
                          color: fuel.badgeColor,
                        }
                      : undefined
                  }
                >
                  <Droplet className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="truncate font-semibold">{fuel.name}</p>
                    {ethanolLabel && (
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          ethanolFree
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                        }`}
                      >
                        {ethanolLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {fuelPrice !== undefined
                      ? `₹${fuelPrice.toFixed(2)} / L • `
                      : ""}
                    {totalVotes === 0
                      ? "Be the first to report"
                      : `${totalVotes} vote${totalVotes === 1 ? "" : "s"}`}
                  </p>
                </div>
              </div>

              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusClass}`}
              >
                {statusLabel}
              </span>
            </div>

            {/* Progress bar */}
            {availabilityPct !== null && (
              <div className="space-y-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-rose-500/25">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${availabilityPct}%` }}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {availabilityPct}% reported available
                </p>
              </div>
            )}

            {/* Vote buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleVote(fuel.id, "available")}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors disabled:opacity-50 ${
                  myVote === "available"
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-card hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400"
                }`}
                aria-label={`Mark ${fuel.name} as available`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
                <span>Available</span>
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
                  {availableCount}
                </span>
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={() => handleVote(fuel.id, "unavailable")}
                className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors disabled:opacity-50 ${
                  myVote === "unavailable"
                    ? "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    : "bg-card hover:border-rose-500/50 hover:text-rose-600 dark:hover:text-rose-400"
                }`}
                aria-label={`Mark ${fuel.name} as unavailable`}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
                <span>Out</span>
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-foreground">
                  {unavailableCount}
                </span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
