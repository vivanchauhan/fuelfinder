"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface WizardLayoutProps {
  title: string;
  children: React.ReactNode;
}

export function WizardLayout({ title, children }: WizardLayoutProps) {
  return (
    <Card className="mx-auto max-w-4xl">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>

      <CardContent>{children}</CardContent>
    </Card>
  );
}
