"use client";

import Link from "next/link";
import { use } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Mail,
  UserRound,
  XCircle,
} from "lucide-react";

import { ReportStatusActions } from "@/features/admin";
import { useAdminReport } from "@/features/admin/hooks/queries";

interface AdminReportDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function AdminReportDetailPage({
  params,
}: AdminReportDetailPageProps) {
  const { id } = use(params);
  const { data: report, isLoading, error } = useAdminReport(id);

  if (isLoading) {
    return (
      <main className="p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="h-5 w-32 animate-pulse rounded bg-muted" />
          <div className="h-36 animate-pulse rounded-xl bg-muted" />
          <div className="h-48 animate-pulse rounded-xl bg-muted" />
        </div>
      </main>
    );
  }

  if (error || !report) {
    return (
      <main className="p-6">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/admin/reports"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Reports
          </Link>

          <div className="mt-6 rounded-xl border p-8 text-center">
            <h1 className="text-xl font-semibold">Report not found</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {error?.message || "This report could not be loaded."}
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/admin/reports"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Reports
        </Link>

        {/* Header */}
        <section className="rounded-xl border bg-background p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold">
                  {formatReportType(report.report_type)}
                </h1>
                <StatusBadge status={report.status} />
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                Submitted{" "}
                {report.created_at
                  ? new Date(report.created_at).toLocaleString()
                  : "Unknown date"}
              </p>
            </div>
          </div>

          {report.description && (
            <div className="mt-5 rounded-lg border bg-muted/30 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Description
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6">
                {report.description}
              </p>
            </div>
          )}

          <div className="mt-6 border-t pt-5">
            <h2 className="mb-3 text-sm font-medium">Moderation actions</h2>
            <ReportStatusActions
              reportId={report.id}
              currentStatus={report.status}
            />
          </div>
        </section>

        {/* Reported pump */}
        <section className="rounded-xl border bg-background p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Building2 className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <h2 className="font-semibold">
                  {report.pump?.name || "Unknown station"}
                </h2>
                {report.pump?.address && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {report.pump.address}
                  </p>
                )}
                {report.pump?.status && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Station status:{" "}
                    <span className="font-medium capitalize text-foreground">
                      {report.pump.status}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <Link
              href={`/admin/verification/${report.pump_id}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted"
            >
              Review station
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>

        {/* Reporter & Resolver */}
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border bg-background p-6">
            <h2 className="font-semibold">Reported by</h2>
            <div className="mt-4 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                <UserRound className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="font-medium">
                  {report.reporter?.display_name ||
                    report.reporter?.username ||
                    "Unknown user"}
                </p>
                {report.reporter?.email && (
                  <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    {report.reporter.email}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-background p-6">
            <h2 className="font-semibold">Resolution</h2>
            {report.resolver || report.resolved_at ? (
              <div className="mt-4 space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Handled by: </span>
                  <span className="font-medium">
                    {report.resolver?.display_name ||
                      report.resolver?.username ||
                      report.resolver?.email ||
                      "Admin"}
                  </span>
                </p>
                {report.resolved_at && (
                  <p>
                    <span className="text-muted-foreground">Date: </span>
                    <span>{new Date(report.resolved_at).toLocaleString()}</span>
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                This report has not been resolved or dismissed yet.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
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

function formatReportType(type: string) {
  return type
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}
