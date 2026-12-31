"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, Clock3, Search, XCircle, Building2 } from "lucide-react";

import { useAdminReports } from "@/features/admin/hooks/queries";

export default function AdminReportsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "resolved" | "dismissed"
  >("all");

  const { data: reports = [], isLoading, error } = useAdminReports();

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reports.filter((report) => {
      const matchesSearch =
        !query ||
        report.report_type?.toLowerCase().includes(query) ||
        report.description?.toLowerCase().includes(query) ||
        report.pump?.name?.toLowerCase().includes(query) ||
        report.pump?.address?.toLowerCase().includes(query) ||
        report.reporter?.display_name?.toLowerCase().includes(query) ||
        report.reporter?.username?.toLowerCase().includes(query) ||
        report.reporter?.email?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || report.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  return (
    <main className="p-6">
      <div className="mx-auto w-full max-w-7xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold">Reports</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Review and manage user-submitted reports.
          </p>
        </div>

        {/* Search + Filters */}
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Search */}
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reports..."
              className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </div>

          {/* Status filters */}
          <div className="flex flex-wrap gap-2">
            <StatusFilterButton
              label="All"
              active={statusFilter === "all"}
              onClick={() => setStatusFilter("all")}
            />

            <StatusFilterButton
              label="Pending"
              active={statusFilter === "pending"}
              onClick={() => setStatusFilter("pending")}
            />

            <StatusFilterButton
              label="Resolved"
              active={statusFilter === "resolved"}
              onClick={() => setStatusFilter("resolved")}
            />

            <StatusFilterButton
              label="Dismissed"
              active={statusFilter === "dismissed"}
              onClick={() => setStatusFilter("dismissed")}
            />
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="mt-6 rounded-xl border">
            <div className="space-y-4 p-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-16 animate-pulse rounded-md bg-muted"
                />
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 p-5">
            <p className="font-medium text-destructive">
              Failed to load reports
            </p>

            <p className="mt-1 text-sm text-destructive/90">{error.message}</p>
          </div>
        )}

        {/* Reports */}
        {!isLoading && !error && (
          <div className="mt-6 overflow-hidden rounded-xl border bg-background">
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/40">
                  <tr>
                    <th className="px-5 py-3 text-left font-medium">Report</th>

                    <th className="px-5 py-3 text-left font-medium">Pump</th>

                    <th className="px-5 py-3 text-left font-medium">
                      Reported By
                    </th>

                    <th className="px-5 py-3 text-left font-medium">Status</th>

                    <th className="px-5 py-3 text-left font-medium">Created</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredReports.map((report) => (
                    <tr
                      key={report.id}
                      className="border-b last:border-0 hover:bg-muted/30"
                    >
                      {/* Report */}
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/reports/${report.id}`}
                          className="block hover:opacity-80"
                        >
                          <p className="font-medium">
                            {formatReportType(report.report_type)}
                          </p>

                          {report.description && (
                            <p className="mt-1 max-w-xs truncate text-xs text-muted-foreground">
                              {report.description}
                            </p>
                          )}
                        </Link>
                      </td>

                      {/* Pump */}
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/verification/${report.pump_id}`}
                          className="block hover:opacity-80"
                        >
                          <p className="font-medium">
                            {report.pump?.name || "Unknown pump"}
                          </p>

                          {report.pump?.address && (
                            <p className="mt-1 max-w-xs truncate text-xs text-muted-foreground">
                              {report.pump.address}
                            </p>
                          )}
                        </Link>
                      </td>

                      {/* Reporter */}
                      <td className="px-5 py-4">
                        <p className="font-medium">
                          {report.reporter?.display_name ||
                            report.reporter?.username ||
                            "Unknown user"}
                        </p>

                        {report.reporter?.email && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {report.reporter.email}
                          </p>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <ReportStatusBadge status={report.status} />
                      </td>

                      {/* Created */}
                      <td className="px-5 py-4 text-muted-foreground">
                        {report.created_at
                          ? new Date(report.created_at).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y md:hidden">
              {filteredReports.map((report) => (
                <Link
                  key={report.id}
                  href={`/admin/reports/${report.id}`}
                  className="block space-y-4 p-4 transition-colors hover:bg-muted/30"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-medium">
                        {formatReportType(report.report_type)}
                      </p>

                      {report.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {report.description}
                        </p>
                      )}
                    </div>

                    <ReportStatusBadge status={report.status} />
                  </div>

                  {/* Pump */}
                  <div>
                    <p className="text-xs text-muted-foreground">Pump</p>

                    <div className="mt-1 flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />

                      <p className="font-medium">
                        {report.pump?.name || "Unknown pump"}
                      </p>
                    </div>
                  </div>

                  {/* Reporter + Date */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Reported By
                      </p>

                      <p className="mt-1 font-medium">
                        {report.reporter?.display_name ||
                          report.reporter?.username ||
                          "Unknown user"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Created</p>

                      <p className="mt-1 font-medium">
                        {report.created_at
                          ? new Date(report.created_at).toLocaleDateString()
                          : "—"}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}

              {filteredReports.length === 0 && (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No reports found.
                </div>
              )}
            </div>

            {/* Desktop Empty */}
            {filteredReports.length === 0 && (
              <div className="hidden p-10 text-center text-sm text-muted-foreground md:block">
                No reports found.
              </div>
            )}
          </div>
        )}

        {/* Result Count */}
        {!isLoading && !error && reports.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            Showing {filteredReports.length} of {reports.length} reports
          </p>
        )}
      </div>
    </main>
  );
}

/* =====================================================
   STATUS FILTER BUTTON
===================================================== */

function StatusFilterButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "border bg-background hover:bg-muted"
      }`}
    >
      {label}
    </button>
  );
}

/* =====================================================
   STATUS BADGE
===================================================== */

function ReportStatusBadge({ status }: { status: string }) {
  if (status === "resolved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Resolved
      </span>
    );
  }

  if (status === "dismissed") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
        <XCircle className="h-3.5 w-3.5" />
        Dismissed
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-700">
      <Clock3 className="h-3.5 w-3.5" />
      Pending
    </span>
  );
}

/* =====================================================
   HELPERS
===================================================== */

function formatReportType(type: string) {
  return type
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}
