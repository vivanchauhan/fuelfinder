"use client";

import { Bookmark } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useIsPumpSaved } from "@/features/saved-pumps/hooks/queries";
import {
  useSavePump,
  useUnsavePump,
} from "@/features/saved-pumps/hooks/mutations";

interface SavePumpButtonProps {
  pumpId: string;
}

export function SavePumpButton({ pumpId }: SavePumpButtonProps) {
  const { user, isAuthenticated } = useAuth();
  const userId = user?.id ?? "";

  const { data: savedEntry, isLoading } = useIsPumpSaved(userId, pumpId);
  const savePump = useSavePump();
  const unsavePump = useUnsavePump();

  const isSaved = Boolean(savedEntry);
  const isPending = savePump.isPending || unsavePump.isPending;

  function handleToggle() {
    if (!isAuthenticated || !user) {
      toast.error("Please sign in to save stations.");
      return;
    }

    if (isSaved) {
      unsavePump.mutate(
        { userId: user.id, pumpId },
        {
          onSuccess: () => toast.success("Removed from saved stations."),
          onError: (err) =>
            toast.error(
              err instanceof Error ? err.message : "Failed to remove station.",
            ),
        },
      );
      return;
    }

    savePump.mutate(
      { user_id: user.id, pump_id: pumpId },
      {
        onSuccess: () => toast.success("Station saved!"),
        onError: (err) =>
          toast.error(
            err instanceof Error ? err.message : "Failed to save station.",
          ),
      },
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading || isPending}
      className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
        isSaved
          ? "border-primary bg-primary/10 text-primary hover:bg-primary/20"
          : "bg-background hover:bg-muted"
      }`}
    >
      <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} />
      {isSaved ? "Saved" : "Save"}
    </button>
  );
}
