"use client";

import { PumpCard, PumpCardSkeleton } from ".";
import { useExplorePumps } from "../hooks/queries";

export function PumpList() {
  const { data, isLoading, error } = useExplorePumps();

  const cards =
    data?.map((pump) => ({
      id: pump.id,
      slug: pump.slug ?? pump.id,
      name: pump.name,
      address: pump.address,
      coverPhoto: pump.cover_photo_url ?? undefined,
      isVerified: pump.status === "approved",
    })) ?? [];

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
        Failed to load pumps.
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="rounded-lg border p-6 text-center">No pumps found.</div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {cards.map((pump) => (
        <PumpCard key={pump.id} pump={pump} />
      ))}
    </div>
  );
}
