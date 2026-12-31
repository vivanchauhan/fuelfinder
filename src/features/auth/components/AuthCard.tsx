import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";

interface AuthCardProps {
  children: ReactNode;
}

export function AuthCard({ children }: AuthCardProps) {
  return (
    <Card className="w-full max-w-md border shadow-sm">
      <CardContent className="p-6 sm:p-8">{children}</CardContent>
    </Card>
  );
}
