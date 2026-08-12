"use client";

import { Check } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";

import { Badge } from "@/components/ui/badge";

import { useServices } from "@/features/services/hooks";

import { getServiceIcon } from "@/lib/utils/service-icon";

import type { AddPumpFormValues } from "../validation";

export function ServiceStep() {
  const form = useFormContext<AddPumpFormValues>();

  const selectedServiceIds = useWatch({
    control: form.control,
    name: "serviceIds",
  });

  const { data: services = [], isLoading } = useServices();

  function toggleService(id: string) {
    const exists = selectedServiceIds.includes(id);

    if (exists) {
      form.setValue(
        "serviceIds",
        selectedServiceIds.filter((serviceId) => serviceId !== id),
        {
          shouldValidate: true,
          shouldDirty: true,
        },
      );
    } else {
      form.setValue("serviceIds", [...selectedServiceIds, id], {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center">
        Loading services...
      </div>
    );
  }

  if (!services.length) {
    return (
      <div className="rounded-lg border border-dashed p-10 text-center">
        <h3 className="font-semibold">No services found</h3>

        <p className="mt-2 text-sm text-muted-foreground">
          No services are currently available.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold">Available Services</h2>

        <p className="text-sm text-muted-foreground">
          Select every service available at this fuel station.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => {
          const selected = selectedServiceIds.includes(service.id);

          const Icon = getServiceIcon(service.category ?? "Other");

          return (
            <button
              key={service.id}
              type="button"
              onClick={() => toggleService(service.id)}
              className={`rounded-xl border p-5 text-left transition-all ${
                selected
                  ? "border-primary bg-primary/5"
                  : "hover:border-primary/50"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className="h-5 w-5" />

                {selected && <Check className="h-5 w-5 text-primary" />}
              </div>

              <div className="mt-4">
                <h4 className="font-medium">{service.name}</h4>

                <p className="mt-1 text-sm text-muted-foreground capitalize">
                  {service.slug.replaceAll("-", " ")}
                </p>

                <Badge variant="secondary" className="mt-3">
                  {service.category ?? "Other"}
                </Badge>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
