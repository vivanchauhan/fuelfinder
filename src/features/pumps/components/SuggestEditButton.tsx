"use client";

import { FormEvent, useState } from "react";
import { PencilLine, X } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { EditsService } from "@/services";

const EDITABLE_FIELDS = [
  { value: "name", label: "Station name" },
  { value: "address", label: "Address" },
  { value: "phone", label: "Phone number" },
  { value: "postal_code", label: "Postal code" },
  { value: "maps_url", label: "Google Maps URL" },
  { value: "description", label: "Description" },
] as const;

type EditableField = (typeof EDITABLE_FIELDS)[number]["value"];

interface SuggestEditButtonProps {
  pumpId: string;
  currentValues: Record<EditableField, string | null | undefined>;
}

export function SuggestEditButton({
  pumpId,
  currentValues,
}: SuggestEditButtonProps) {
  const { user, isAuthenticated } = useAuth();

  const [open, setOpen] = useState(false);
  const [fieldName, setFieldName] = useState<EditableField>("phone");
  const [newValue, setNewValue] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const oldValue = currentValues[fieldName] ?? "";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!isAuthenticated || !user) {
      toast.error("Please sign in to suggest an edit.");
      return;
    }

    if (!newValue.trim()) {
      toast.error("Please enter the updated value.");
      return;
    }

    setSubmitting(true);
    try {
      await EditsService.createEdit({
        pump_id: pumpId,
        user_id: user.id,
        field_name: fieldName,
        old_value: oldValue || null,
        new_value: newValue.trim(),
        status: "pending",
      });

      toast.success("Edit suggestion submitted for review!");
      setNewValue("");
      setOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to submit suggestion.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => {
          if (!isAuthenticated) {
            toast.error("Please sign in to suggest an edit.");
            return;
          }
          setOpen((prev) => !prev);
        }}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md border bg-background px-4 py-2 text-sm font-medium transition-colors hover:border-primary/50 hover:text-primary"
      >
        <PencilLine className="h-4 w-4" />
        Suggest an edit
      </button>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-xl border bg-background p-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Suggest an edit</h3>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded p-1 hover:bg-muted"
              aria-label="Close suggest edit form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">
              Field to update
            </span>
            <select
              value={fieldName}
              onChange={(event) => {
                setFieldName(event.target.value as EditableField);
                setNewValue("");
              }}
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              {EDITABLE_FIELDS.map((field) => (
                <option key={field.value} value={field.value}>
                  {field.label}
                </option>
              ))}
            </select>
          </label>

          {oldValue && (
            <div className="rounded-lg border bg-muted/40 px-3 py-2 text-xs">
              <span className="text-muted-foreground">Current: </span>
              <span className="font-medium">{oldValue}</span>
            </div>
          )}

          <label className="block space-y-1">
            <span className="text-xs font-medium text-muted-foreground">
              Suggested value
            </span>
            {fieldName === "description" ? (
              <textarea
                rows={3}
                value={newValue}
                onChange={(event) => setNewValue(event.target.value)}
                placeholder="Enter the updated description..."
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                required
              />
            ) : (
              <input
                type="text"
                value={newValue}
                onChange={(event) => setNewValue(event.target.value)}
                placeholder="Enter the updated value..."
                className="h-9 w-full rounded-md border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                required
              />
            )}
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit suggestion"}
          </button>
        </form>
      )}
    </div>
  );
}
