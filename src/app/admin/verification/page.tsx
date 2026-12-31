"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Search,
  XCircle,
} from "lucide-react";

import { useAdminPumpsByStatus } from "@/features/pumps/hooks/queries";

type PumpStatus = "pending" | "verified" | "hidden";

const tabs: {
  value: PumpStatus;
  label: string;
  icon: typeof Clock3;
}[] = [
  { value: "pending", label: "Pending", icon: Clock3 },
  { value: "verified", label: "Verified", icon: CheckCircle2 },
  { value: "hidden", label: "Hidden", icon: XCircle },
];

export default function AdminVerificationPage() {
  const [status, setStatus] = useState<PumpStatus>("pending");
  const [search, setSearch] = useState("");

  const { data: pumps = [], isLoading, error } = useAdminPumpsByStatus(status);

  const filteredPumps = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return pumps;

    return pumps.filter(
      (pump) =>
        pump.name.toLowerCase().includes(query) ||
        pump.address.toLowerCase().includes(query),
    );
  }, [pumps, search]);

  return (
    <main className="p-6">
      <div className="mx-auto w-full max-w-7xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold">Pump Verification</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review, edit, approve, or reject submitted fuel stations.
          </p>
        </div>

        {/* Tabs + Search */}
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:border-b">
          <div className="flex gap-1 border-b md:border-b-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = status === tab.value;

              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatus(tab.value)}
                  className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full max-w-sm md:pb-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground md:top-[calc(50%-4px)]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by station name or address..."
              className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </div>
        </div>

        {/* Content */}
        <div className="mt-6">
          {isLoading && (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-24 animate-pulse rounded-xl border bg-background"
                />
              ))}
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-6">
              <p className="font-medium text-destructive">
                Failed to load pumps
              </p>
              <p className="mt-1 text-sm text-destructive/90">
                {error.message}
              </p>
            </div>
          )}

          {!isLoading && !error && filteredPumps.length === 0 && (
            <div className="rounded-xl border border-dashed bg-background p-12 text-center">
              <p className="font-medium">No {status} stations found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {search
                  ? "Try clearing your search term."
                  : "There are currently no stations in this category."}
              </p>
            </div>
          )}

          {!isLoading && !error && filteredPumps.length > 0 && (
            <div className="space-y-3">
              {filteredPumps.map((pump) => (
                <div
                  key={pump.id}
                  className="rounded-xl border bg-background p-5 transition-colors hover:bg-muted/20"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="truncate font-semibold">{pump.name}</h2>
                        <PumpStatusBadge status={pump.status} />
                      </div>

                      <p className="mt-1.5 flex items-start gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span className="line-clamp-2">{pump.address}</span>
                      </p>

                      <p className="mt-2 text-xs text-muted-foreground">
                        Submitted{" "}
                        {pump.created_at
                          ? new Date(pump.created_at).toLocaleDateString()
                          : "Unknown date"}
                      </p>
                    </div>

                    <Link
                      href={`/admin/verification/${pump.id}`}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                      Review station
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!isLoading && !error && pumps.length > 0 && (
            <p className="mt-4 text-xs text-muted-foreground">
              Showing {filteredPumps.length} of {pumps.length} {status} stations
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

function PumpStatusBadge({ status }: { status: string }) {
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
