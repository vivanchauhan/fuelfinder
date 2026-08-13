"use client";

import { PumpCard, PumpCardSkeleton } from ".";
import { useExplorePumps } from "../hooks/queries";

export function PumpList() {
  const { data, isLoading, error } = useExplorePumps();

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <PumpCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive p-6 text-center">
        <p className="font-medium">Failed to load fuel stations.</p>

        <p className="mt-1 text-sm text-muted-foreground">
          Please try again later.
        </p>
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="rounded-lg border p-6 text-center">
        <p className="font-medium">No fuel stations found.</p>

        <p className="mt-1 text-sm text-muted-foreground">
          There are no approved fuel stations available yet.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {data.map((pump) => (
        <PumpCard key={pump.id} pump={pump} />
      ))}
    </div>
  );
}
