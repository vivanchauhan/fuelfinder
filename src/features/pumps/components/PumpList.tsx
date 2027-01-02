"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, LocateFixed, Map as MapIcon, Plus, X } from "lucide-react";
import { toast } from "sonner";

import { PumpMap } from "@/components/map/PumpMap";
import {
  calculateDistanceKm,
  hasValidCoordinates,
} from "@/lib/utils/distance";
import { isEthanolFreePetrol } from "@/lib/utils/fuel-badges";
import {
  EmptyState,
  PumpCard,
  PumpCardSkeleton,
  PumpFilters,
  PumpSearch,
  type PumpFilterValues,
} from ".";
import { useExplorePumps } from "../hooks/queries";

interface UserLocation {
  latitude: number;
  longitude: number;
}

export function PumpList() {
  const { data, isLoading, error } = useExplorePumps();

  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "map">("grid");
  const [locating, setLocating] = useState(false);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [ethanolFreeOnly, setEthanolFreeOnly] = useState(false);
  const [filters, setFilters] = useState<PumpFilterValues>({
    companyId: "",
    cityId: "",
    fuelSlug: "",
    serviceSlug: "",
  });

  function handleNearMeToggle() {
    if (userLocation) {
      setUserLocation(null);
      return;
    }

    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocating(false);
        toast.success("Sorting stations by distance from you.");
      },
      (geoError) => {
        setLocating(false);
        toast.error(geoError.message || "Could not get your location.");
      },
    );
  }

  const filterOptions = useMemo(() => {
    const pumps = data ?? [];

    const companyMap = new Map<string, string>();
    const cityMap = new Map<string, string>();
    const fuelMap = new Map<string, string>();
    const serviceMap = new Map<string, string>();

    for (const pump of pumps) {
      companyMap.set(pump.company.id, pump.company.name);
      cityMap.set(pump.city.id, pump.city.name);

      for (const fuel of pump.fuels) {
        fuelMap.set(fuel.slug, fuel.name);
      }

      for (const service of pump.services) {
        serviceMap.set(service.slug, service.name);
      }
    }

    const toSortedOptions = (map: Map<string, string>) =>
      [...map.entries()]
        .map(([value, label]) => ({ value, label }))
        .sort((a, b) => a.label.localeCompare(b.label));

    return {
      companies: toSortedOptions(companyMap),
      cities: toSortedOptions(cityMap),
      fuels: toSortedOptions(fuelMap),
      services: toSortedOptions(serviceMap),
    };
  }, [data]);

  const filteredPumps = useMemo(() => {
    const pumps = data ?? [];
    const query = search.trim().toLowerCase();

    const matched = pumps
      .filter((pump) => {
        if (ethanolFreeOnly && !pump.fuels.some(isEthanolFreePetrol)) {
          return false;
        }

        if (filters.companyId && pump.company.id !== filters.companyId) {
          return false;
        }

        if (filters.cityId && pump.city.id !== filters.cityId) {
          return false;
        }

        if (
          filters.fuelSlug &&
          !pump.fuels.some((fuel) => fuel.slug === filters.fuelSlug)
        ) {
          return false;
        }

        if (
          filters.serviceSlug &&
          !pump.services.some((service) => service.slug === filters.serviceSlug)
        ) {
          return false;
        }

        if (!query) return true;

        return (
          pump.name.toLowerCase().includes(query) ||
          pump.address.toLowerCase().includes(query) ||
          pump.city.name.toLowerCase().includes(query) ||
          pump.company.name.toLowerCase().includes(query) ||
          pump.fuels.some((fuel) => fuel.name.toLowerCase().includes(query))
        );
      })
      .map((pump) => {
        if (
          userLocation &&
          hasValidCoordinates(pump.latitude, pump.longitude) &&
          typeof pump.longitude === "number"
        ) {
          return {
            ...pump,
            distanceKm: calculateDistanceKm(
              userLocation.latitude,
              userLocation.longitude,
              pump.latitude,
              pump.longitude,
            ),
          };
        }

        return pump;
      });

    if (userLocation) {
      matched.sort((a, b) => {
        const aDist =
          typeof a.distanceKm === "number"
            ? a.distanceKm
            : Number.POSITIVE_INFINITY;
        const bDist =
          typeof b.distanceKm === "number"
            ? b.distanceKm
            : Number.POSITIVE_INFINITY;
        return aDist - bDist;
      });
    }

    return matched;
  }, [data, search, filters, userLocation, ethanolFreeOnly]);

  const quickFuelChips = filterOptions.fuels.slice(0, 5);
  const quickServiceChips = filterOptions.services.slice(0, 4);

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <PumpCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive p-6 text-center">
        <p className="font-medium">Failed to load fuel stations.</p>

        <p className="mt-1 text-sm text-muted-foreground">
          Please try again later.
        </p>
      </div>
    );
  }

  if (!data?.length) {
    return (
      <EmptyState
        title="No fuel stations yet"
        description="There are no verified fuel stations available yet. Be the first to add one."
        action={
          <Link
            href="/add-pump"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Add station
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Explore fuel stations
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Showing {filteredPumps.length} of {data.length} verified stations
            {userLocation ? " • sorted by distance" : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setEthanolFreeOnly((prev) => !prev)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-md border px-3 text-sm font-semibold transition-colors ${
              ethanolFreeOnly
                ? "border-emerald-500 bg-emerald-600 text-white"
                : "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 dark:text-emerald-400"
            }`}
          >
            E0 · Ethanol-Free
          </button>

          <button
            type="button"
            onClick={handleNearMeToggle}
            disabled={locating}
            className={`inline-flex h-10 items-center gap-1.5 rounded-md border px-3 text-sm font-medium transition-colors disabled:opacity-50 ${
              userLocation
                ? "border-primary bg-primary/10 text-primary"
                : "bg-background hover:bg-muted"
            }`}
          >
            <LocateFixed className="h-4 w-4" />
            {locating ? "Locating..." : userLocation ? "Near me" : "Near me"}
            {userLocation && <X className="ml-0.5 h-3.5 w-3.5" />}
          </button>

          <div className="inline-flex rounded-md border bg-background p-1">
            <button
              type="button"
              onClick={() => setView("grid")}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                view === "grid"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              List
            </button>
            <button
              type="button"
              onClick={() => setView("map")}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium transition-colors ${
                view === "map"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <MapIcon className="h-4 w-4" />
              Map
            </button>
          </div>
        </div>
      </div>

      {/* Search + Filters + Quick Chips */}
      <div className="space-y-3 rounded-xl border bg-card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <PumpSearch value={search} onChange={setSearch} />
        </div>

        <PumpFilters
          values={filters}
          onChange={setFilters}
          companies={filterOptions.companies}
          cities={filterOptions.cities}
          fuels={filterOptions.fuels}
          services={filterOptions.services}
        />

        {(quickFuelChips.length > 0 || quickServiceChips.length > 0) && (
          <div className="flex flex-wrap gap-2 border-t pt-3">
            {quickFuelChips.map((chip) => {
              const active = filters.fuelSlug === chip.value;
              return (
                <button
                  key={`fuel-${chip.value}`}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      fuelSlug: active ? "" : chip.value,
                    }))
                  }
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}

            {quickServiceChips.map((chip) => {
              const active = filters.serviceSlug === chip.value;
              return (
                <button
                  key={`svc-${chip.value}`}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      serviceSlug: active ? "" : chip.value,
                    }))
                  }
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Content */}
      {filteredPumps.length === 0 ? (
        <EmptyState
          title="No matching stations"
          description="Try clearing your search term or adjusting the selected filters."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setEthanolFreeOnly(false);
                setFilters({
                  companyId: "",
                  cityId: "",
                  fuelSlug: "",
                  serviceSlug: "",
                });
              }}
              className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
            >
              Clear all filters
            </button>
          }
        />
      ) : view === "map" ? (
        <PumpMap pumps={filteredPumps} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredPumps.map((pump) => (
            <PumpCard key={pump.id} pump={pump} />
          ))}
        </div>
      )}
    </div>
  );
}
