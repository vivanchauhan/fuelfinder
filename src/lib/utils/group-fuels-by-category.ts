import type { CompanyAvailableFuelWithRelations } from "@/services/company-available-fuel";

export function groupFuelsByCategory(
  fuels: CompanyAvailableFuelWithRelations[],
) {
  return fuels.reduce<Record<string, CompanyAvailableFuelWithRelations[]>>(
    (acc, fuel) => {
      const category = fuel.fuel_type.fuel_category.name;

      if (!acc[category]) {
        acc[category] = [];
      }

      acc[category].push(fuel);

      return acc;
    },
    {},
  );
}
