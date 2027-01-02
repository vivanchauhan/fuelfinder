"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRequestPumpDeletion } from "@/features/admin/hooks/mutations";

interface DeletePumpButtonProps {
  pumpId: string;
  pumpName: string;
}

export function DeletePumpButton({
  pumpId,
  pumpName,
}: DeletePumpButtonProps) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const requestDeletion = useRequestPumpDeletion();

  async function handleDelete() {
    const trimmed = reason.trim();
    if (!trimmed) {
      toast.error("Please provide a deletion reason.");
      return;
    }

    try {
      await requestDeletion.mutateAsync({ pumpId, reason: trimmed });
      toast.success(
        `"${pumpName}" removed from public listings and scheduled for permanent deletion in 14 days.`,
      );
      setReason("");
      setOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete pump.",
      );
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        disabled={requestDeletion.isPending}
        className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 className="mr-2 h-4 w-4" />
        Delete Pump
      </Button>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Pump?</AlertDialogTitle>
            <AlertDialogDescription>
              This pump will be removed from public listings immediately and
              permanently deleted after 14 days. You can restore it before
              permanent deletion.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor="deletion-reason">Reason for deletion</Label>
            <Textarea
              id="deletion-reason"
              placeholder="Explain why this pump is being deleted..."
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              disabled={requestDeletion.isPending}
              rows={4}
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={requestDeletion.isPending}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={requestDeletion.isPending || !reason.trim()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {requestDeletion.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Pump
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
