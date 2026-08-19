"use client";

import { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import { useApprovePump, useRejectPump } from "@/features/admin/hooks";

interface VerificationActionsProps {
  pumpId: string;
}

export function VerificationActions({ pumpId }: VerificationActionsProps) {
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);

  const [rejectionReason, setRejectionReason] = useState("");

  const approvePump = useApprovePump();
  const rejectPump = useRejectPump();

  const isProcessing = approvePump.isPending || rejectPump.isPending;

  async function handleApprove() {
    try {
      await approvePump.mutateAsync(pumpId);

      toast.success("Pump approved successfully.");
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error ? error.message : "Failed to approve pump.",
      );
    }
  }

  async function handleReject() {
    const notes = rejectionReason.trim();

    if (!notes) {
      toast.error("Please provide a rejection reason.");
      return;
    }

    try {
      await rejectPump.mutateAsync({
        pumpId,
        notes,
      });

      toast.success("Pump rejected successfully.");

      setRejectionReason("");
      setRejectDialogOpen(false);
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error ? error.message : "Failed to reject pump.",
      );
    }
  }

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Reject */}
        <Button
          type="button"
          variant="outline"
          disabled={isProcessing}
          onClick={() => setRejectDialogOpen(true)}
          className="border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <X className="mr-2 h-4 w-4" />
          Reject
        </Button>

        {/* Approve */}
        <Button type="button" disabled={isProcessing} onClick={handleApprove}>
          {approvePump.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Approving...
            </>
          ) : (
            <>
              <Check className="mr-2 h-4 w-4" />
              Approve
            </>
          )}
        </Button>
      </div>

      {/* Reject confirmation */}
      <AlertDialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reject this fuel station?</AlertDialogTitle>

            <AlertDialogDescription>
              This station will be marked as rejected and will not remain
              active.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-2 py-2">
            <Label htmlFor="rejection-reason">Reason for rejection</Label>

            <Textarea
              id="rejection-reason"
              placeholder="Explain why this station is being rejected..."
              value={rejectionReason}
              onChange={(event) => setRejectionReason(event.target.value)}
              disabled={rejectPump.isPending}
              rows={4}
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={rejectPump.isPending}>
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={handleReject}
              disabled={rejectPump.isPending || !rejectionReason.trim()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {rejectPump.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                <>
                  <X className="mr-2 h-4 w-4" />
                  Reject station
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
