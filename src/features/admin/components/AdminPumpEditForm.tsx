"use client";

import { FormEvent, useState } from "react";
import { Loader2, Save, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import {
  useUpdateAdminPump,
  useUpdateAdminPumpRelations,
} from "@/features/admin/hooks";

import type { PumpDetailsData } from "@/types/pump-details";

import { ServiceService } from "@/services";

interface AdminPumpEditFormProps {
  data: PumpDetailsData;
  onCancel: () => void;
  onSaved?: () => void;
}

export function AdminPumpEditForm({
  data,
  onCancel,
  onSaved,
}: AdminPumpEditFormProps) {
  const pump = data.pump;

  /*
   * -------------------------
   * BASIC DETAILS
   * -------------------------
   */

  const [name, setName] = useState(pump.name);
  const [description, setDescription] = useState(pump.description ?? "");
  const [address, setAddress] = useState(pump.address);
  const [postalCode, setPostalCode] = useState(pump.postal_code ?? "");
  const [phone, setPhone] = useState(pump.phone ?? "");
  const [mapsUrl, setMapsUrl] = useState(pump.maps_url ?? "");

  /*
   * -------------------------
   * LOCATION
   * -------------------------
   */

  const [latitude, setLatitude] = useState(pump.latitude?.toString() ?? "");

  const [longitude, setLongitude] = useState(pump.longitude?.toString() ?? "");

  const [googlePlaceId, setGooglePlaceId] = useState(
    pump.google_place_id ?? "",
  );

  const [mapProvider, setMapProvider] = useState(pump.map_provider ?? "mapbox");

  /*
   * -------------------------
   * CURRENT SELECTIONS
   * -------------------------
   */

  const [selectedFuelIds, setSelectedFuelIds] = useState<string[]>(
    data.fuels.map((fuel) => fuel.id),
  );

  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(
    data.services.map((service) => service.id),
  );

  /*
   * -------------------------
   * MASTER SERVICES
   * -------------------------
   *
   * Fuel options come from data.availableFuels because they
   * are restricted to this pump's company.
   */

  const { data: services = [], isLoading: servicesLoading } = useQuery({
    queryKey: ["services", "active"],
    queryFn: ServiceService.getServices,
  });

  /*
   * -------------------------
   * MUTATIONS
   * -------------------------
   */

  const updatePump = useUpdateAdminPump();
  const updateRelations = useUpdateAdminPumpRelations();

  const isSaving = updatePump.isPending || updateRelations.isPending;

  /*
   * -------------------------
   * TOGGLE HELPERS
   * -------------------------
   */

  function toggleFuel(fuelId: string) {
    setSelectedFuelIds((current) =>
      current.includes(fuelId)
        ? current.filter((id) => id !== fuelId)
        : [...current, fuelId],
    );
  }

  function toggleService(serviceId: string) {
    setSelectedServiceIds((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId],
    );
  }

  /*
   * -------------------------
   * SUBMIT
   * -------------------------
   */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsedLatitude = latitude.trim() === "" ? null : Number(latitude);

    const parsedLongitude = longitude.trim() === "" ? null : Number(longitude);

    if (parsedLatitude !== null && !Number.isFinite(parsedLatitude)) {
      return;
    }

    if (parsedLongitude !== null && !Number.isFinite(parsedLongitude)) {
      return;
    }

    try {
      /*
       * Update the main pumps row.
       */
      await updatePump.mutateAsync({
        pumpId: pump.id,

        values: {
          name: name.trim(),
          description: description.trim() || null,
          address: address.trim(),
          postal_code: postalCode.trim() || null,
          phone: phone.trim() || null,
          maps_url: mapsUrl.trim() || null,

          latitude: parsedLatitude,
          longitude: parsedLongitude,

          google_place_id: googlePlaceId.trim() || null,

          map_provider: mapProvider.trim() || "mapbox",
        },
      });

      /*
       * Update the pump's fuels and services.
       */
      await updateRelations.mutateAsync({
        pumpId: pump.id,

        fuelTypeIds: selectedFuelIds,

        serviceIds: selectedServiceIds,

        currentFuels: data.fuels.map((fuel) => ({
          id: fuel.id,
          pumpFuelId: fuel.pumpFuelId,
        })),

        currentServices: data.services.map((service) => ({
          id: service.id,
          pumpServiceId: service.pumpServiceId,
        })),
      });

      onSaved?.();
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Station information */}
      <section className="rounded-xl border p-5">
        <div className="mb-5">
          <h2 className="font-semibold">Station information</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Correct or complete the information submitted by the user.
          </p>
        </div>

        <div className="grid gap-5">
          {/* Name */}
          <div>
            <label
              htmlFor="pump-name"
              className="mb-2 block text-sm font-medium"
            >
              Station name
            </label>

            <input
              id="pump-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Address */}
          <div>
            <label
              htmlFor="pump-address"
              className="mb-2 block text-sm font-medium"
            >
              Address
            </label>

            <input
              id="pump-address"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              required
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Postal + Phone */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pump-postal-code"
                className="mb-2 block text-sm font-medium"
              >
                Postal code
              </label>

              <input
                id="pump-postal-code"
                value={postalCode}
                onChange={(event) => setPostalCode(event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div>
              <label
                htmlFor="pump-phone"
                className="mb-2 block text-sm font-medium"
              >
                Phone
              </label>

              <input
                id="pump-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="pump-description"
              className="mb-2 block text-sm font-medium"
            >
              Description
            </label>

            <textarea
              id="pump-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          {/* Maps URL */}
          <div>
            <label
              htmlFor="pump-maps-url"
              className="mb-2 block text-sm font-medium"
            >
              Google Maps URL
            </label>

            <input
              id="pump-maps-url"
              type="url"
              value={mapsUrl}
              onChange={(event) => setMapsUrl(event.target.value)}
              placeholder="https://maps.google.com/..."
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="rounded-xl border p-5">
        <div className="mb-5">
          <h2 className="font-semibold">Location</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Add or correct the coordinates used by FuelFinder.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pump-latitude"
              className="mb-2 block text-sm font-medium"
            >
              Latitude
            </label>

            <input
              id="pump-latitude"
              type="number"
              step="any"
              value={latitude}
              onChange={(event) => setLatitude(event.target.value)}
              placeholder="28.6139"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>

          <div>
            <label
              htmlFor="pump-longitude"
              className="mb-2 block text-sm font-medium"
            >
              Longitude
            </label>

            <input
              id="pump-longitude"
              type="number"
              step="any"
              value={longitude}
              onChange={(event) => setLongitude(event.target.value)}
              placeholder="77.2090"
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="pump-place-id"
            className="mb-2 block text-sm font-medium"
          >
            Google Place ID
          </label>

          <input
            id="pump-place-id"
            value={googlePlaceId}
            onChange={(event) => setGooglePlaceId(event.target.value)}
            placeholder="Optional"
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="mt-5">
          <label
            htmlFor="pump-map-provider"
            className="mb-2 block text-sm font-medium"
          >
            Map provider
          </label>

          <input
            id="pump-map-provider"
            value={mapProvider}
            onChange={(event) => setMapProvider(event.target.value)}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </section>

      {/* Company fuels */}
      <section className="rounded-xl border p-5">
        <div className="mb-5">
          <h2 className="font-semibold">Available fuels</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Select the fuels this particular pump offers. Only fuels supported
            by{" "}
            <span className="font-medium text-foreground">
              {data.company?.name ?? "this company"}
            </span>{" "}
            are shown.
          </p>
        </div>

        {data.availableFuels.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No fuel types are configured for this company.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.availableFuels.map((fuel) => {
              const isSelected = selectedFuelIds.includes(fuel.id);

              return (
                <label
                  key={fuel.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleFuel(fuel.id)}
                    className="h-4 w-4 rounded"
                  />

                  <span className="text-sm font-medium">{fuel.name}</span>
                </label>
              );
            })}
          </div>
        )}
      </section>

      {/* Services */}
      <section className="rounded-xl border p-5">
        <div className="mb-5">
          <h2 className="font-semibold">Services & amenities</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Select the services and amenities available at this particular pump.
          </p>
        </div>

        {servicesLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading services...
          </div>
        ) : services.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No services available.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const isSelected = selectedServiceIds.includes(service.id);

              return (
                <label
                  key={service.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleService(service.id)}
                    className="h-4 w-4 rounded"
                  />

                  <span className="text-sm font-medium">{service.name}</span>
                </label>
              );
            })}
          </div>
        )}
      </section>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X className="h-4 w-4" />
          Cancel
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}

          {isSaving ? "Saving..." : "Save changes"}
        </button>
      </div>

      {(updatePump.isError || updateRelations.isError) && (
        <p className="text-sm text-destructive">
          Failed to save pump details. Please try again.
        </p>
      )}
    </form>
  );
}
