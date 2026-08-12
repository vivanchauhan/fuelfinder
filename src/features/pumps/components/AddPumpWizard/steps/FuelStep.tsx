"use client";
//step3
import { useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Check, Fuel } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { groupFuelsByCategory } from "@/lib/utils/group-fuels-by-category";

import type { AddPumpFormValues } from "../validation";

import { useCompanyAvailableFuels } from "@/features/company-available-fuels/hooks";

export function FuelStep() {
  const form = useFormContext<AddPumpFormValues>();

  const companyId = useWatch({
    control: form.control,
    name: "companyId",
  });

  const selectedFuelIds = useWatch({
    control: form.control,
    name: "fuelIds",
  });

  const { data: fuels = [], isLoading } = useCompanyAvailableFuels(companyId);

  const groupedFuels = useMemo(() => groupFuelsByCategory(fuels), [fuels]);
  //check
  console.log("Company ID:", companyId);
  console.log("Fuels:", fuels);

  function toggleFuel(id: string) {
    const exists = selectedFuelIds.includes(id);

    if (exists) {
      form.setValue(
        "fuelIds",
        selectedFuelIds.filter((fuelId) => fuelId !== id),
        {
          shouldValidate: true,
          shouldDirty: true,
        },
      );
    } else {
      form.setValue("fuelIds", [...selectedFuelIds, id], {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }

  if (!companyId) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <Fuel className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />

        <h3 className="font-semibold">Select a company first</h3>

        <p className="mt-2 text-sm text-muted-foreground">
          Go back to Step 1 and choose a fuel company.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Loading available fuels...
      </div>
    );
  }
  if (!fuels.length) {
    return (
      <div className="rounded-xl border border-dashed p-10 text-center">
        <Fuel className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />

        <h3 className="font-semibold">No fuel types available</h3>

        <p className="mt-2 text-sm text-muted-foreground">
          This company doesn&apos;t have any configured fuel types yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {Object.entries(groupedFuels).map(([category, fuels]) => (
        <section key={category} className="space-y-4">
          <h3 className="text-lg font-semibold">{category}</h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {fuels.map((fuel) => {
              const selected = selectedFuelIds.includes(fuel.fuel_type.id);

              return (
                <button
                  type="button"
                  key={fuel.id}
                  onClick={() => toggleFuel(fuel.fuel_type.id)}
                  className={`rounded-xl border p-5 text-left transition-all ${
                    selected
                      ? "border-primary bg-primary/5"
                      : "hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Fuel className="h-5 w-5" />

                    {selected && <Check className="h-5 w-5 text-primary" />}
                  </div>

                  <div className="mt-4">
                    <h4 className="font-medium">{fuel.fuel_type.name}</h4>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {fuel.fuel_type.slug}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {fuel.fuel_type.description}
                    </p>
                    <Badge variant="secondary" className="mt-3">
                      {fuel.fuel_type.fuel_category.name}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
