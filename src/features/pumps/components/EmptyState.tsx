import { Fuel } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  title = "No fuel stations found.",
  description = "Try adjusting your search or filters to see more stations.",
  action,
}: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed bg-background p-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
        <Fuel className="h-6 w-6 text-muted-foreground" />
      </div>

      <h3 className="mt-4 font-semibold">{title}</h3>

      <p className="mt-1 text-sm text-muted-foreground">{description}</p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
