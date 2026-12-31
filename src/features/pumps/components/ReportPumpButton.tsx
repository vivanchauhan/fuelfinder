"use client";

import { FormEvent, useState } from "react";
import { Flag, X } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useCreateReport } from "@/features/reports/hooks/mutations";

const REPORT_TYPES = [
  { value: "wrong_location", label: "Wrong location" },
  { value: "closed_permanently", label: "Permanently closed" },
  { value: "incorrect_info", label: "Incorrect information" },
  { value: "missing_fuel", label: "Missing or wrong fuel" },
  { value: "other", label: "Other issue" },
];

interface ReportPumpButtonProps {
  pumpId: string;
}

export function ReportPumpButton({ pumpId }: ReportPumpButtonProps) {
  const { user, isAuthenticated } = useAuth();
  const createReport = useCreateReport();

  const [open, setOpen] = useState(false);
  const [reportType, setReportType] = useState("incorrect_info");
  const [description, setDescription] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!isAuthenticated || !user) {
      toast.error("Please sign in to report an issue.");
      return;
    }

    createReport.mutate(
      {
        pump_id: pumpId,
        reported_by: user.id,
        report_type: reportType,
        description: description.trim() || null,
        status: "pending",
      },
      {
        onSuccess: () => {
          toast.success("Report submitted. Thank you for helping!");
          setDescription("");
          setOpen(false);
        },
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Failed to submit report.",
          ),
      },
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => {
          if (!isAuthenticated) {
            toast.error("Please sign in to report an issue.");
            return;
          }
          setOpen((prev) => !prev);
        }}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Flag className="h-4 w-4" />
        Report an issue
      </button>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-xl border bg-background p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Report issue</h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 hover:bg-muted"
              aria-label="Close report form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">
              Issue type
            </span>
            <select
              value={reportType}
              onChange={(event) => setReportType(event.target.value)}
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              {REPORT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">
              Details (optional)
            </span>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              placeholder="Tell us what needs fixing..."
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </label>

          <button
            type="submit"
            disabled={createReport.isPending}
            className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {createReport.isPending ? "Submitting..." : "Submit report"}
          </button>
        </form>
      )}
    </div>
  );
}
