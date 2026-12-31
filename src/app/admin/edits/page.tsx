"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { AdminService, EditsService } from "@/services";

const ALLOWED_PUMP_FIELDS = new Set([
  "name",
  "address",
  "phone",
  "postal_code",
  "maps_url",
  "description",
]);

type EditFilter = "all" | "pending" | "approved" | "rejected";

export default function AdminEditsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<EditFilter>("pending");

  const { data: edits = [], isLoading, error } = useQuery({
    queryKey: ["admin", "edits"],
    queryFn: EditsService.getEdits,
  });

  const filteredEdits = useMemo(() => {
    if (statusFilter === "all") return edits;
    return edits.filter((edit) => (edit.status ?? "pending") === statusFilter);
  }, [edits, statusFilter]);

  const approveMutation = useMutation({
    mutationFn: async (edit: (typeof edits)[number]) => {
      if (!user) throw new Error("You must be signed in.");

      if (ALLOWED_PUMP_FIELDS.has(edit.field_name)) {
        await AdminService.updatePump(edit.pump_id, {
          [edit.field_name]: edit.new_value,
        });
      }

      return EditsService.approveEdit(edit.id, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "edits"] });
      toast.success("Edit approved and applied to the station.");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to approve edit."),
  });

  const rejectMutation = useMutation({
    mutationFn: async (editId: string) => {
      if (!user) throw new Error("You must be signed in.");
      return EditsService.rejectEdit(editId, user.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "edits"] });
      toast.success("Edit suggestion rejected.");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to reject edit."),
  });

  const isMutating = approveMutation.isPending || rejectMutation.isPending;

  return (
    <main className="p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Suggested Edits</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review and apply community-submitted station updates.
          </p>
        </div>

        {/* Status tabs */}
        <div className="flex flex-wrap gap-2">
          {(["pending", "approved", "rejected", "all"] as EditFilter[]).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-md px-3 py-2 text-sm font-medium capitalize transition-colors ${
                  statusFilter === tab
                    ? "bg-primary text-primary-foreground"
                    : "border bg-background hover:bg-muted"
                }`}
              >
                {tab}
              </button>
            ),
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl border bg-background"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
            {error.message}
          </div>
        ) : filteredEdits.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-background p-12 text-center text-sm text-muted-foreground">
            No {statusFilter === "all" ? "" : statusFilter} edit suggestions.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEdits.map((edit) => (
              <div
                key={edit.id}
                className="rounded-xl border bg-background p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold uppercase tracking-wide">
                        {edit.field_name.replace(/_/g, " ")}
                      </span>
                      <EditStatusBadge status={edit.status ?? "pending"} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Submitted{" "}
                      {edit.created_at
                        ? new Date(edit.created_at).toLocaleString()
                        : "Unknown date"}
                    </p>
                  </div>

                  <Link
                    href={`/admin/verification/${edit.pump_id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    View station
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                    <p className="text-[11px] font-medium uppercase text-muted-foreground">
                      Old value
                    </p>
                    <p className="mt-1 break-words text-muted-foreground">
                      {edit.old_value || "—"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
                    <p className="text-[11px] font-medium uppercase text-primary">
                      Suggested value
                    </p>
                    <p className="mt-1 break-words font-medium">
                      {edit.new_value}
                    </p>
                  </div>
                </div>

                {(edit.status ?? "pending") === "pending" && (
                  <div className="flex flex-wrap gap-2 border-t pt-3">
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => approveMutation.mutate(edit)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Approve & apply
                    </button>
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => rejectMutation.mutate(edit.id)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-rose-300 px-3.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-500/10 disabled:opacity-50"
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function EditStatusBadge({ status }: { status: string }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Approved
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-medium text-rose-600 dark:text-rose-400">
        <XCircle className="h-3.5 w-3.5" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
      <Clock3 className="h-3.5 w-3.5" />
      Pending
    </span>
  );
}
