"use client";

import { RotateCcw } from "lucide-react";

export interface PumpFilterValues {
  companyId: string;
  cityId: string;
  fuelSlug: string;
  serviceSlug: string;
}

export interface FilterOption {
  value: string;
  label: string;
}

interface PumpFiltersProps {
  values: PumpFilterValues;
  onChange: (next: PumpFilterValues) => void;
  companies: FilterOption[];
  cities: FilterOption[];
  fuels: FilterOption[];
  services: FilterOption[];
}

export function PumpFilters({
  values,
  onChange,
  companies,
  cities,
  fuels,
  services,
}: PumpFiltersProps) {
  const hasFilters = Boolean(
    values.companyId || values.cityId || values.fuelSlug || values.serviceSlug,
  );

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        value={values.companyId}
        onChange={(e) => onChange({ ...values, companyId: e.target.value })}
        aria-label="Filter by company"
        className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
      >
        <option value="">All brands</option>
        {companies.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <select
        value={values.cityId}
        onChange={(e) => onChange({ ...values, cityId: e.target.value })}
        aria-label="Filter by city"
        className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
      >
        <option value="">All cities</option>
        {cities.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <select
        value={values.fuelSlug}
        onChange={(e) => onChange({ ...values, fuelSlug: e.target.value })}
        aria-label="Filter by fuel type"
        className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
      >
        <option value="">All fuels</option>
        {fuels.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <select
        value={values.serviceSlug}
        onChange={(e) => onChange({ ...values, serviceSlug: e.target.value })}
        aria-label="Filter by service"
        className="h-10 rounded-md border bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
      >
        <option value="">All services</option>
        {services.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button
          type="button"
          onClick={() =>
            onChange({
              companyId: "",
              cityId: "",
              fuelSlug: "",
              serviceSlug: "",
            })
          }
          className="inline-flex h-10 items-center gap-1.5 rounded-md border px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      )}
    </div>
  );
}
