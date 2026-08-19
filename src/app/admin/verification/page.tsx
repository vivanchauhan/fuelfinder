"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";

import { useAdminPumpsByStatus } from "@/features/pumps/hooks/queries";

type PumpStatus = "pending" | "verified" | "hidden";

const tabs: {
  value: PumpStatus;
  label: string;
  icon: typeof Clock3;
}[] = [
  {
    value: "pending",
    label: "Pending",
    icon: Clock3,
  },
  {
    value: "verified",
    label: "Verified",
    icon: CheckCircle2,
  },
  {
    value: "hidden",
    label: "Hidden",
    icon: XCircle,
  },
];

export default function AdminVerificationPage() {
  const [status, setStatus] = useState<PumpStatus>("pending");

  const { data: pumps, isLoading, error } = useAdminPumpsByStatus(status);

  return (
    <div className="p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold">Pump Verification</h1>

        <p className="mt-1 text-sm text-muted-foreground">
          Review and manage fuel station submissions.
        </p>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-2 border-b">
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

      {/* Content */}
      <div className="mt-6">
        {isLoading && (
          <div className="rounded-lg border bg-background p-8 text-center">
            <p className="text-sm text-muted-foreground">Loading pumps...</p>
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-destructive bg-background p-8 text-center">
            <p className="text-sm text-destructive">Failed to load pumps.</p>

            <p className="mt-1 text-xs text-muted-foreground">
              {error.message}
            </p>
          </div>
        )}

        {!isLoading && !error && pumps && pumps.length === 0 && (
          <div className="rounded-lg border bg-background p-12 text-center">
            <p className="font-medium">No {status} pumps</p>

            <p className="mt-1 text-sm text-muted-foreground">
              There are currently no pumps in this category.
            </p>
          </div>
        )}

        {!isLoading && !error && pumps && pumps.length > 0 && (
          <div className="space-y-4">
            {pumps.map((pump) => (
              <div
                key={pump.id}
                className="rounded-xl border bg-background p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-semibold">{pump.name}</h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {pump.address}
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                      <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium capitalize">
                        {pump.status}
                      </span>

                      <span className="text-xs text-muted-foreground">
                        {pump.created_at
                          ? new Date(pump.created_at).toLocaleDateString()
                          : "Unknown date"}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/admin/verification/${pump.id}`}
                    className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    Review Pump
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
