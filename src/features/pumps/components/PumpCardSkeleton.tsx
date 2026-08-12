import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function PumpCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <div className="flex gap-3">
          <Skeleton className="h-12 w-12 rounded-lg" />

          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-40" />

            <Skeleton className="h-4 w-56" />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <Skeleton className="h-4 w-full" />

        <Skeleton className="h-4 w-3/4" />

        <div className="flex gap-2">
          <Skeleton className="h-6 w-16 rounded-full" />

          <Skeleton className="h-6 w-16 rounded-full" />

          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </CardContent>

      <CardFooter className="justify-between">
        <Skeleton className="h-4 w-20" />

        <Skeleton className="h-4 w-12" />
      </CardFooter>
    </Card>
  );
}
