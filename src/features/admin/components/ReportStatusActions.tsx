"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  useDismissReport,
  useResolveReport,
} from "@/features/admin/hooks/mutations";

interface ReportStatusActionsProps {
  reportId: string;
  currentStatus: string;
}

export function ReportStatusActions({
  reportId,
  currentStatus,
}: ReportStatusActionsProps) {
  const { user } = useAuth();
  const resolveReport = useResolveReport();
  const dismissReport = useDismissReport();

  const isPendingAction = resolveReport.isPending || dismissReport.isPending;

  function handleResolve() {
    if (!user) {
      toast.error("You must be signed in to resolve reports.");
      return;
    }

    resolveReport.mutate(
      { reportId, adminId: user.id },
      {
        onSuccess: () => toast.success("Report marked as resolved."),
        onError: (error) =>
          toast.error(
            error instanceof Error
              ? error.message
              : "Failed to resolve report.",
          ),
      },
    );
  }

  function handleDismiss() {
    if (!user) {
      toast.error("You must be signed in to dismiss reports.");
      return;
    }

    dismissReport.mutate(
      { reportId, adminId: user.id },
      {
        onSuccess: () => toast.success("Report dismissed."),
        onError: (error) =>
          toast.error(
            error instanceof Error
              ? error.message
              : "Failed to dismiss report.",
          ),
      },
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      {currentStatus !== "resolved" && (
        <button
          type="button"
          onClick={handleResolve}
          disabled={isPendingAction}
          className="inline-flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4" />
          {resolveReport.isPending ? "Resolving..." : "Resolve report"}
        </button>
      )}

      {currentStatus !== "dismissed" && (
        <button
          type="button"
          onClick={handleDismiss}
          disabled={isPendingAction}
          className="inline-flex items-center gap-2 rounded-md border border-red-300 bg-background px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <XCircle className="h-4 w-4" />
          {dismissReport.isPending ? "Dismissing..." : "Dismiss report"}
        </button>
      )}
    </div>
  );
}
