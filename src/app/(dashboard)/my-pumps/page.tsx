"use client";

import Link from "next/link";
import { CheckCircle2, Clock3, Plus, XCircle } from "lucide-react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useMyPumps } from "@/features/pumps/hooks/queries";
import { EmptyState } from "@/features/pumps/components";

export default function MyPumpsPage() {
  const { user, loading } = useAuth();
  const { data: pumps = [], isLoading, error } = useMyPumps(user?.id ?? "");

  if (loading || isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="h-24 animate-pulse rounded-xl bg-muted" />
        <div className="h-24 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border bg-background p-8 text-center">
        <h1 className="text-xl font-semibold">Sign in required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please sign in to view your submitted stations.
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

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
        Failed to load your stations: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Pumps</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Stations you have submitted and their verification status.
          </p>
        </div>

        <Link
          href="/add-pump"
          className="inline-flex w-fit items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add station
        </Link>
      </div>

      {pumps.length === 0 ? (
        <EmptyState
          title="No submissions yet"
          description="Submit a fuel station to help grow the FuelFinder directory."
          action={
            <Link
              href="/add-pump"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Add your first station
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {pumps.map((pump) => (
            <div
              key={pump.id}
              className="flex flex-col gap-4 rounded-xl border bg-background p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{pump.name}</h2>
                  <StatusBadge status={pump.status} />
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {pump.address}
                </p>
                {pump.created_at && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Submitted {new Date(pump.created_at).toLocaleDateString()}
                  </p>
                )}
              </div>

              {pump.status === "verified" && (
                <Link
                  href={`/pumps/${pump.id}`}
                  className="shrink-0 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  View station
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Verified
      </span>
    );
  }

  if (status === "hidden") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
        <XCircle className="h-3.5 w-3.5" />
        Hidden
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-700">
      <Clock3 className="h-3.5 w-3.5" />
      Pending
    </span>
  );
}
