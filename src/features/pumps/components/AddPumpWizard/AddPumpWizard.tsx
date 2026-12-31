"use client";

import Link from "next/link";
import { useCreatePump } from "@/features/pumps/hooks";

import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { ADD_PUMP_STEPS } from "./constants";
import { WizardLayout } from "./WizardLayout";
import { WizardNavigation } from "./WizardNavigation";
import { addPumpSchema, type AddPumpFormValues } from "./validation";

import { BasicInfoStep } from "./steps/BasicInfoStep";
import { LocationStep } from "./steps/LocationStep";
import { FuelStep } from "./steps/FuelStep";
import { ServiceStep } from "@/features/pumps/components/AddPumpWizard/steps/ServiceStep";
import { PhotosStep } from "./steps/PhotosStep";
import { ReviewStep } from "./steps/ReviewStep";

export function AddPumpWizard() {
  const [step, setStep] = useState(1);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [submissionStage, setSubmissionStage] = useState<
    "creating" | "uploading" | "finalizing"
  >("creating");
  const { mutateAsync: createPump, isPending: isSubmitting } = useCreatePump();

  const form = useForm<AddPumpFormValues>({
    resolver: zodResolver(addPumpSchema),
    defaultValues: {
      companyId: "",
      name: "",
      phone: "",
      mapsUrl: "",
      description: "",

      countryId: "",
      stateId: "",
      cityName: "",
      address: "",
      postalCode: "",

      latitude: undefined,
      longitude: undefined,

      fuelIds: [],
      serviceIds: [],
      photos: [],
    },
    mode: "onTouched",
    shouldUnregister: false,
  });

  const next = async () => {
    let valid = false;

    switch (step) {
      case 1:
        valid = await form.trigger([
          "companyId",
          "name",
          "phone",
          "mapsUrl",
          "description",
        ]);
        break;

      case 2:
        valid = await form.trigger([
          "countryId",
          "stateId",
          "cityName",
          "address",
          "postalCode",
        ]);
        break;

      case 3:
        valid = await form.trigger(["fuelIds"]);
        break;

      case 4:
        valid = await form.trigger(["serviceIds"]);
        break;

      case 5:
        valid = await form.trigger(["photos"]);
        break;

      case 6:
        valid = await form.trigger();
        break;

      default:
        valid = true;
    }

    if (!valid) return;

    // Step 6 = final submission
    if (step === ADD_PUMP_STEPS.length) {
      const values = form.getValues();

      try {
        setSubmissionStage("creating");
        setUploadProgress(0);

        await createPump({
          values,

          onUploadProgress: (uploaded) => {
            setSubmissionStage("uploading");
            setUploadProgress(uploaded);
          },

          onStageChange: (stage) => {
            setSubmissionStage(stage);
          },
        });

        //setSubmissionStage("success");
        setShowSuccess(true);

        console.log("Pump created successfully");
      } catch (error) {
        console.error("Failed to create pump:", error);
      }

      return;
    }

    setStep((prev) => prev + 1);
  };
  const previous = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <BasicInfoStep />;
      case 2:
        return <LocationStep />;
      case 3:
        return <FuelStep />;
      case 4:
        return <ServiceStep />;
      case 5:
        return <PhotosStep />;
      case 6:
        return <ReviewStep />;

      default:
        return (
          <div className="rounded-lg border border-dashed p-8 text-center">
            {ADD_PUMP_STEPS[step - 1]} coming soon...
          </div>
        );
    }
  };

  return (
    <FormProvider {...form}>
      <WizardLayout
        title={ADD_PUMP_STEPS[step - 1]}
        currentStep={step}
        totalSteps={ADD_PUMP_STEPS.length}
        steps={ADD_PUMP_STEPS}
      >
        {renderStep()}
        {isSubmitting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border bg-background p-8 shadow-2xl">
              <div className="space-y-6">
                {/* Header */}
                <div className="text-center">
                  <h2 className="text-xl font-semibold">
                    {submissionStage === "creating" &&
                      "Creating fuel station..."}

                    {submissionStage === "uploading" && "Uploading photos..."}

                    {submissionStage === "finalizing" &&
                      "Finalizing submission..."}
                  </h2>

                  <p className="mt-2 text-sm text-muted-foreground">
                    Please don&apos;t close this window.
                  </p>
                </div>

                {/* Creating */}
                {submissionStage === "creating" && (
                  <div className="flex justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
                  </div>
                )}

                {/* Uploading */}
                {submissionStage === "uploading" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span>Uploading photos</span>

                      <span className="text-muted-foreground">
                        {uploadProgress}/{form.getValues("photos").length}
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{
                          width: `${
                            form.getValues("photos").length > 0
                              ? (uploadProgress /
                                  form.getValues("photos").length) *
                                100
                              : 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Finalizing */}
                {submissionStage === "finalizing" && (
                  <div className="flex justify-center">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SUCCESS POPUP — OUTSIDE isSubmitting */}
        {showSuccess && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border bg-background p-8 text-center shadow-2xl">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <span className="text-2xl">✓</span>
              </div>

              <h2 className="text-xl font-semibold">
                Fuel station created successfully
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Your fuel station and {form.getValues("photos").length} photos
                have been uploaded.
              </p>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link
                  href="/my-pumps"
                  className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border px-4 text-sm font-medium hover:bg-muted"
                >
                  My submissions
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setShowSuccess(false);
                    setStep(1);
                    form.reset();
                    setUploadProgress(0);
                    setSubmissionStage("creating");
                  }}
                  className="h-10 flex-1 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Add another
                </button>
              </div>
            </div>
          </div>
        )}
        <WizardNavigation
          currentStep={step}
          totalSteps={ADD_PUMP_STEPS.length}
          isSubmitting={isSubmitting}
          onNext={next}
          onPrevious={previous}
        />
      </WizardLayout>
    </FormProvider>
  );
}
