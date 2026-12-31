"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface WizardLayoutProps {
  title: string;
  currentStep?: number;
  totalSteps?: number;
  steps?: readonly string[];
  children: React.ReactNode;
}

export function WizardLayout({
  title,
  currentStep,
  totalSteps,
  steps,
  children,
}: WizardLayoutProps) {
  const showProgress =
    typeof currentStep === "number" &&
    typeof totalSteps === "number" &&
    totalSteps > 0;

  const progressPercent = showProgress
    ? Math.round((currentStep / totalSteps) * 100)
    : 0;

  return (
    <Card className="mx-auto max-w-4xl shadow-xs">
      <CardHeader className="space-y-4 border-b bg-muted/20">
        {showProgress && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>
                Step {currentStep} of {totalSteps}
              </span>
              <span>{progressPercent}% complete</span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {steps && steps.length > 0 && (
              <div className="hidden grid-cols-6 gap-2 pt-1 sm:grid">
                {steps.map((label, index) => {
                  const stepNumber = index + 1;
                  const completed = stepNumber < currentStep;
                  const active = stepNumber === currentStep;

                  return (
                    <span
                      key={label}
                      className={`truncate text-[11px] font-medium ${
                        active
                          ? "text-primary"
                          : completed
                            ? "text-foreground"
                            : "text-muted-foreground"
                      }`}
                    >
                      {stepNumber}. {label}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>

      <CardContent className="pt-6">{children}</CardContent>
    </Card>
  );
}
