// "use client";

// import { Button } from "@/components/ui/button";

// interface WizardNavigationProps {
//   currentStep: number;
//   totalSteps: number;
//   onNext: () => void;
//   onPrevious: () => void;
// }

// export function WizardNavigation({
//   currentStep,
//   totalSteps,
//   onNext,
//   onPrevious,
// }: WizardNavigationProps) {
//   return (
//     <div className="mt-8 flex justify-between">
//       <Button
//         variant="outline"
//         onClick={onPrevious}
//         disabled={currentStep === 1}
//       >
//         Previous
//       </Button>

//       <Button onClick={onNext}>
//         {currentStep === totalSteps ? "Submit" : "Next"}
//       </Button>
//     </div>
//   );
// }

"use client";

import { Button } from "@/components/ui/button";

interface WizardNavigationProps {
  currentStep: number;
  totalSteps: number;
  isSubmitting?: boolean;
  onNext: () => void;
  onPrevious: () => void;
}

export function WizardNavigation({
  currentStep,
  totalSteps,
  isSubmitting = false,
  onNext,
  onPrevious,
}: WizardNavigationProps) {
  return (
    <div className="flex items-center justify-between">
      <Button
        variant="outline"
        onClick={onPrevious}
        disabled={currentStep === 1 || isSubmitting}
      >
        Previous
      </Button>

      <Button onClick={onNext} disabled={isSubmitting}>
        {isSubmitting
          ? "Submitting..."
          : currentStep === totalSteps
            ? "Submit"
            : "Next"}
      </Button>
    </div>
  );
}
