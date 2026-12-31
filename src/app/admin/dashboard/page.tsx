"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Users,
} from "lucide-react";

import { useAdminPumps } from "@/features/pumps/hooks/queries";
import { useAdminReports, useAdminUsers } from "@/features/admin/hooks/queries";

export default function AdminDashboardPage() {
  const { data: pumps = [], isLoading: pumpsLoading } = useAdminPumps();
  const { data: reports = [], isLoading: reportsLoading } = useAdminReports();
  const { data: users = [], isLoading: usersLoading } = useAdminUsers();

  const pendingPumps = pumps.filter((p) => p.status === "pending");
  const verifiedPumps = pumps.filter((p) => p.status === "verified");
  const pendingReports = reports.filter((r) => r.status === "pending");

  const isLoading = pumpsLoading || reportsLoading || usersLoading;

  return (
    <main className="p-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            FuelFinder moderation queues and platform overview.
          </p>
        </div>

        {/* Stat cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Pending verification"
            value={isLoading ? "—" : String(pendingPumps.length)}
            href="/admin/verification"
            icon={Clock3}
          />
          <StatCard
            title="Verified stations"
            value={isLoading ? "—" : String(verifiedPumps.length)}
            href="/admin/verification"
            icon={CheckCircle2}
          />
          <StatCard
            title="Open reports"
            value={isLoading ? "—" : String(pendingReports.length)}
            href="/admin/reports"
            icon={AlertTriangle}
          />
          <StatCard
            title="Total users"
            value={isLoading ? "—" : String(users.length)}
            href="/admin/users"
            icon={Users}
          />
        </section>

        {/* Queues */}
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border bg-background p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Recent pending stations</h2>
              <Link
                href="/admin/verification"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {pumpsLoading ? (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-14 animate-pulse rounded-lg bg-muted"
                  />
                ))}
              </div>
            ) : pendingPumps.length === 0 ? (
              <p className="mt-6 text-sm text-muted-foreground">
                No stations waiting for verification.
              </p>
            ) : (
              <ul className="mt-4 divide-y">
                {pendingPumps.slice(0, 5).map((pump) => (
                  <li key={pump.id} className="py-3">
                    <Link
                      href={`/admin/verification/${pump.id}`}
                      className="flex items-center justify-between gap-4 hover:opacity-80"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{pump.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {pump.address}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {pump.created_at
                          ? new Date(pump.created_at).toLocaleDateString()
                          : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border bg-background p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Recent open reports</h2>
              <Link
                href="/admin/reports"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {reportsLoading ? (
              <div className="mt-4 space-y-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-14 animate-pulse rounded-lg bg-muted"
                  />
                ))}
              </div>
            ) : pendingReports.length === 0 ? (
              <p className="mt-6 text-sm text-muted-foreground">
                No open reports right now.
              </p>
            ) : (
              <ul className="mt-4 divide-y">
                {pendingReports.slice(0, 5).map((report) => (
                  <li key={report.id} className="py-3">
                    <Link
                      href={`/admin/reports/${report.id}`}
                      className="flex items-center justify-between gap-4 hover:opacity-80"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium capitalize">
                          {report.report_type.replace(/_/g, " ")}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {report.pump?.name || "Unknown station"}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {report.created_at
                          ? new Date(report.created_at).toLocaleDateString()
                          : ""}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Master data shortcuts */}
        <section>
          <h2 className="mb-3 font-semibold">Master data</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickLink href="/admin/companies" label="Companies" />
            <QuickLink href="/admin/fuel-types" label="Fuel Types" />
            <QuickLink href="/admin/services" label="Services" />
            <QuickLink href="/admin/prices" label="Fuel Prices" />
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  href,
  icon: Icon,
}: {
  title: string;
  value: string;
  href: string;
  icon: typeof Clock3;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border bg-background p-5 transition-colors hover:bg-muted/40"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
    </Link>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-xl border bg-background px-4 py-3 text-sm font-medium transition-colors hover:bg-muted/40"
    >
      <span>{label}</span>
      <ArrowRight className="h-4 w-4 text-muted-foreground" />
    </Link>
  );
}
