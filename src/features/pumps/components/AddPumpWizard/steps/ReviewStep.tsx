"use client";

import Image from "next/image";
import { useFormContext, useWatch } from "react-hook-form";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { useActiveCompanies } from "@/features/companies/hooks";
import { useCountries } from "@/features/countries/hooks";
import { useStatesByCountry } from "@/features/states/hooks";
import { useCompanyAvailableFuels } from "@/features/company-available-fuels/hooks";
import { useServices } from "@/features/services/hooks";

import type { AddPumpFormValues } from "../validation";

function ReviewItem({
  label,
  value,
}: {
  label: string;
  value?: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>

      <p className="font-medium break-words">{value || "—"}</p>
    </div>
  );
}

export function ReviewStep() {
  const form = useFormContext<AddPumpFormValues>();

  const values = useWatch({
    control: form.control,
  }) as AddPumpFormValues;

  const { data: companies = [] } = useActiveCompanies();

  const { data: countries = [] } = useCountries();

  const { data: states = [] } = useStatesByCountry(values.countryId ?? "");

  const { data: fuels = [] } = useCompanyAvailableFuels(values.companyId ?? "");

  const { data: services = [] } = useServices();

  const company = companies.find((company) => company.id === values.companyId);

  const country = countries.find((country) => country.id === values.countryId);

  const state = states.find((state) => state.id === values.stateId);

  const fuelIds = values.fuelIds ?? [];
  const serviceIds = values.serviceIds ?? [];
  const photos = values.photos ?? [];

  const selectedFuels = fuels.filter((fuel) =>
    (fuelIds ?? []).includes(fuel.fuel_type.id),
  );

  const selectedServices = services.filter((service) =>
    (serviceIds ?? []).includes(service.id),
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold">Review Fuel Station</h2>

        <p className="text-muted-foreground">
          Please verify all information before submitting.
        </p>
      </div>

      {/* Basic Information */}

      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-6 md:grid-cols-2">
          <ReviewItem label="Company" value={company?.name} />

          <ReviewItem label="Pump Name" value={values.name} />

          <ReviewItem label="Phone" value={values.phone} />

          {/* <ReviewItem label="Google Maps Location" value={values.mapsUrl} /> */}
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">
              Google Maps Location
            </p>

            {values.mapsUrl ? (
              <a
                href={values.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline underline-offset-4"
              >
                Open Google Maps
              </a>
            ) : (
              <p className="font-medium">—</p>
            )}
          </div>

          <div className="md:col-span-2">
            <ReviewItem label="Description" value={values.description} />
          </div>
        </CardContent>
      </Card>

      {/* Location */}

      <Card>
        <CardHeader>
          <CardTitle>Location</CardTitle>
        </CardHeader>

        <CardContent className="grid gap-6 md:grid-cols-2">
          <ReviewItem label="Country" value={country?.name} />

          <ReviewItem label="State" value={state?.name} />

          <ReviewItem label="City" value={values.cityName} />

          <ReviewItem label="Postal Code" value={values.postalCode} />

          <div className="md:col-span-2">
            <ReviewItem label="Address" value={values.address} />
          </div>
        </CardContent>
      </Card>
      {/* Fuels */}

      <Card>
        <CardHeader>
          <CardTitle>Available Fuels</CardTitle>
        </CardHeader>

        <CardContent>
          {selectedFuels.length ? (
            <div className="flex flex-wrap gap-2">
              {selectedFuels.map((fuel) => (
                <Badge key={fuel.id}>{fuel.fuel_type.name}</Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No fuels selected.</p>
          )}
        </CardContent>
      </Card>

      {/* Services */}

      <Card>
        <CardHeader>
          <CardTitle>Available Services</CardTitle>
        </CardHeader>

        <CardContent>
          {selectedServices.length ? (
            <div className="flex flex-wrap gap-2">
              {selectedServices.map((service) => (
                <Badge key={service.id} variant="secondary">
                  {service.name}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No services selected.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Photos */}

      <Card>
        <CardHeader>
          <CardTitle>Photos</CardTitle>
        </CardHeader>

        <CardContent>
          {photos.length ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative aspect-square overflow-hidden rounded-xl border"
                >
                  <Image
                    src={photo.preview}
                    alt={photo.file?.name ?? "Uploaded photo"}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No photos uploaded.</p>
          )}
        </CardContent>
      </Card>

      <div className="rounded-xl border bg-muted/40 p-4">
        <p className="text-sm text-muted-foreground">
          Please review all information carefully before submitting your fuel
          station. If you notice any mistakes, click <strong>Previous</strong>{" "}
          to make changes.
        </p>
      </div>
    </div>
  );
}
