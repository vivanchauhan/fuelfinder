"use client";

import { Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useRestoreDeletedPump } from "@/features/admin/hooks/mutations";

interface RestorePumpButtonProps {
  pumpId: string;
  pumpName: string;
}

export function RestorePumpButton({
  pumpId,
  pumpName,
}: RestorePumpButtonProps) {
  const restorePump = useRestoreDeletedPump();

  async function handleRestore() {
    try {
      await restorePump.mutateAsync(pumpId);
      toast.success(`"${pumpName}" restored to verified status.`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to restore pump.",
      );
    }
  }

  return (
    <Button
      type="button"
      onClick={handleRestore}
      disabled={restorePump.isPending}
    >
      {restorePump.isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Restoring...
        </>
      ) : (
        <>
          <RotateCcw className="mr-2 h-4 w-4" />
          Restore Pump
        </>
      )}
    </Button>
  );
}
