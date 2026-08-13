"use client";

import React from "react";
import Image from "next/image";
import { PumpGallery } from "@/features/pumps/components";
import Link from "next/link";
import { ArrowLeft, Fuel, MapPin, Phone, ShieldCheck } from "lucide-react";

import { usePumpDetails } from "@/features/pumps/hooks/queries";

interface PumpDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function PumpDetailsPage({ params }: PumpDetailsPageProps) {
  const resolvedParams = React.use(params);

  const id = resolvedParams.id;

  const { data, isLoading, error } = usePumpDetails(id);

  if (isLoading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="h-5 w-32 animate-pulse rounded bg-muted" />

          <div className="aspect-video animate-pulse rounded-2xl bg-muted" />

          <div className="space-y-3">
            <div className="h-9 w-72 animate-pulse rounded bg-muted" />
            <div className="h-5 w-40 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="container mx-auto px-4 py-8">
        <Link
          href="/explore"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>

        <div className="rounded-xl border p-8 text-center">
          <h1 className="text-xl font-semibold">Fuel station not found</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            This station may have been removed or is no longer available.
          </p>
        </div>
      </main>
    );
  }

  const { pump, company, city, fuels, services } = data;

  return (
    <main className="container mx-auto px-4 py-8">
      <Link
        href="/explore"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* Main content */}
        <div className="space-y-8">
          {/* Cover */}
          <PumpGallery
            pumpId={pump.id}
            pumpName={pump.name}
            isVerified={data.isVerified}
          />

          {/* Header */}
          <section>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{pump.name}</h1>

              {company && (
                <span className="text-muted-foreground">• {company.name}</span>
              )}
            </div>

            <div className="mt-3 flex items-start gap-2 text-muted-foreground">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />

              <span>
                {pump.address}
                {city ? `, ${city.name}` : ""}
                {pump.postal_code ? ` - ${pump.postal_code}` : ""}
              </span>
            </div>

            {pump.phone && (
              <a
                href={`tel:${pump.phone}`}
                className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <Phone className="h-4 w-4" />
                {pump.phone}
              </a>
            )}
          </section>

          {/* Description */}
          {pump.description && (
            <section>
              <h2 className="mb-3 text-xl font-semibold">About this station</h2>

              <p className="leading-7 text-muted-foreground">
                {pump.description}
              </p>
            </section>
          )}

          {/* Fuels */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Fuel className="h-5 w-5" />

              <h2 className="text-xl font-semibold">Available fuels</h2>
            </div>

            {fuels.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {fuels.map((fuel) => (
                  <div key={fuel.id} className="rounded-lg border px-4 py-2.5">
                    <p className="text-sm font-medium">{fuel.name}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No fuel information available.
              </p>
            )}
          </section>

          {/* Services */}
          <section>
            <h2 className="mb-4 text-xl font-semibold">Services & amenities</h2>

            {services.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {services.map((service) => (
                  <div
                    key={service.id}
                    className="rounded-lg border px-4 py-3 text-sm"
                  >
                    {service.name}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No service information available.
              </p>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          {company && (
            <section className="rounded-xl border p-5">
              <h2 className="mb-4 font-semibold">Fuel company</h2>

              <div className="flex items-center gap-3">
                {company.logoUrl ? (
                  <div className="relative h-12 w-12 overflow-hidden rounded-lg border">
                    <Image
                      src={company.logoUrl}
                      alt={company.name}
                      fill
                      className="object-contain p-1"
                      sizes="48px"
                    />
                  </div>
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                    <Fuel className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}

                <div>
                  <p className="font-medium">{company.name}</p>

                  {data.isVerified && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-green-600">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Verified station
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          <section className="rounded-xl border p-5">
            <h2 className="mb-4 font-semibold">Station information</h2>

            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">City</dt>

                <dd className="text-right font-medium">{city?.name ?? "—"}</dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Fuels</dt>

                <dd className="font-medium">{fuels.length}</dd>
              </div>

              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Services</dt>

                <dd className="font-medium">{services.length}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </main>
  );
}
