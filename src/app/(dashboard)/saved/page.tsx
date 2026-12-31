"use client";

import Link from "next/link";
import { Bookmark, ExternalLink, MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useExplorePumps } from "@/features/pumps/hooks/queries";
import { EmptyState } from "@/features/pumps/components";
import { useSavedPumps } from "@/features/saved-pumps/hooks/queries";
import { useUnsavePump } from "@/features/saved-pumps/hooks/mutations";

export default function SavedStationsPage() {
  const { user, loading } = useAuth();
  const userId = user?.id ?? "";

  const { data: saved = [], isLoading: savedLoading } = useSavedPumps(userId);
  const { data: pumps = [], isLoading: pumpsLoading } = useExplorePumps();
  const unsavePump = useUnsavePump();

  if (loading || savedLoading || pumpsLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-44 animate-pulse rounded bg-muted" />
        <div className="h-24 animate-pulse rounded-xl bg-muted" />
        <div className="h-24 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <h1 className="text-xl font-semibold">Sign in required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please sign in to view your saved stations.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const pumpById = new Map(pumps.map((pump) => [pump.id, pump]));
  const savedStations = saved
    .map((entry) => ({
      entry,
      pump: pumpById.get(entry.pump_id),
    }))
    .filter((item) => Boolean(item.pump));

  function handleRemove(pumpId: string, name: string) {
    unsavePump.mutate(
      { userId, pumpId },
      {
        onSuccess: () => toast.success(`Removed ${name} from saved stations.`),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Failed to remove station.",
          ),
      },
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Saved Stations</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Quick access to your bookmarked fuel stations.
        </p>
      </div>

      {savedStations.length === 0 ? (
        <EmptyState
          title="No saved stations yet"
          description="Tap Save on any station page to keep it handy here."
          action={
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Bookmark className="h-4 w-4" />
              Browse stations
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {savedStations.map(({ entry, pump }) => {
            if (!pump) return null;

            const directionsUrl =
              pump.mapsUrl ||
              (typeof pump.latitude === "number" &&
              typeof pump.longitude === "number"
                ? `https://www.google.com/maps/search/?api=1&query=${pump.latitude},${pump.longitude}`
                : null);

            return (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-primary/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/pumps/${pump.id}`}
                        className="truncate font-semibold hover:text-primary"
                      >
                        {pump.name}
                      </Link>
                      <p className="mt-0.5 text-xs font-medium text-primary">
                        {pump.company.name}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemove(pump.id, pump.name)}
                      disabled={unsavePump.isPending}
                      className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Remove ${pump.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-3 flex items-start gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="line-clamp-2">
                      {pump.address}, {pump.city.name}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 border-t pt-3">
                  <Link
                    href={`/pumps/${pump.id}`}
                    className="inline-flex h-9 items-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    View station
                  </Link>
                  {directionsUrl && (
                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium hover:bg-muted"
                    >
                      Directions
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
