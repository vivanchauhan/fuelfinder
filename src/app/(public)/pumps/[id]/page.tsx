"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Fuel,
  MapPin,
  Navigation,
  Phone,
  Share2,
  ShieldCheck,
  Wrench,
} from "lucide-react";

import { PumpMap } from "@/components/map/PumpMap";
import {
  FuelAvailabilityVotes,
  PumpGallery,
  ReportPumpButton,
  SavePumpButton,
  SuggestEditButton,
} from "@/features/pumps/components";
import { usePumpDetails } from "@/features/pumps/hooks/queries";

interface PumpDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

function hasValidCoords(lat: unknown, lng: unknown): boolean {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export default function PumpDetailsPage({ params }: PumpDetailsPageProps) {
  const { id } = React.use(params);
  const { data, isLoading, error } = usePumpDetails(id);

  async function handleShare(name: string) {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Station link copied!");
    } catch {
      // user cancelled share sheet
    }
  }

  if (isLoading) {
    return (
      <main className="container mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <div className="aspect-video animate-pulse rounded-2xl bg-muted" />
            <div className="h-36 animate-pulse rounded-2xl bg-muted" />
            <div className="h-48 animate-pulse rounded-2xl bg-muted" />
          </div>
          <div className="space-y-4">
            <div className="h-64 animate-pulse rounded-2xl bg-muted" />
            <div className="h-32 animate-pulse rounded-2xl bg-muted" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="container mx-auto max-w-3xl px-4 py-12">
        <Link
          href="/explore"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>

        <div className="rounded-2xl border bg-card p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Fuel className="h-6 w-6 text-muted-foreground" />
          </div>
          <h1 className="mt-4 text-xl font-semibold">Fuel station not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This station may have been removed or is no longer available.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Browse all stations
          </Link>
        </div>
      </main>
    );
  }

  const { pump, company, city, fuels, services } = data;
  const coordsOk = hasValidCoords(pump.latitude, pump.longitude);

  const directionsUrl =
    pump.maps_url ||
    (coordsOk
      ? `https://www.google.com/maps/search/?api=1&query=${pump.latitude},${pump.longitude}`
      : null);

  return (
    <main className="container mx-auto max-w-6xl px-4 py-6 md:py-10">
      {/* Top breadcrumb */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Link>

        {city && (
          <Link
            href={`/city/${encodeURIComponent(city.name.toLowerCase().replace(/\s+/g, "-"))}`}
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            More in {city.name} →
          </Link>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* Left column */}
        <div className="min-w-0 space-y-6">
          {/* Gallery */}
          <div className="overflow-hidden rounded-2xl border bg-card p-2 sm:p-3">
            <PumpGallery
              pumpId={pump.id}
              pumpName={pump.name}
              isVerified={data.isVerified}
            />
          </div>

          {/* Station Hero Card */}
          <section className="rounded-2xl border bg-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-4">
                {company?.logoUrl ? (
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-background">
                    <Image
                      src={company.logoUrl}
                      alt={company.name}
                      fill
                      className="object-contain p-1.5"
                      sizes="56px"
                    />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Fuel className="h-6 w-6" />
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                      {pump.name}
                    </h1>
                    {data.isVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    )}
                  </div>

                  {company && (
                    <p className="mt-1 text-sm font-medium text-primary">
                      {company.name}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 border-t pt-5 text-sm">
              <div className="flex items-start gap-2.5 text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  {pump.address}
                  {city ? `, ${city.name}` : ""}
                  {pump.postal_code ? ` - ${pump.postal_code}` : ""}
                </span>
              </div>

              {pump.phone && (
                <a
                  href={`tel:${pump.phone}`}
                  className="inline-flex items-center gap-2.5 font-medium text-foreground transition-colors hover:text-primary"
                >
                  <Phone className="h-4 w-4 text-primary" />
                  {pump.phone}
                </a>
              )}
            </div>

            {/* Action bar */}
            <div className="mt-6 flex flex-wrap gap-2.5 border-t pt-5">
              {directionsUrl && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Navigation className="h-4 w-4" />
                  Get directions
                </a>
              )}

              <SavePumpButton pumpId={pump.id} />

              <button
                type="button"
                onClick={() => handleShare(pump.name)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
            </div>
          </section>

          {/* About */}
          {pump.description && (
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="text-lg font-semibold">About this station</h2>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {pump.description}
              </p>
            </section>
          )}

          {/* Fuels & live voting */}
          <section className="rounded-2xl border bg-card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Fuel className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold">Available fuels</h2>
                  <p className="text-xs text-muted-foreground">
                    Live community availability votes
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                {fuels.length} fuel{fuels.length === 1 ? "" : "s"}
              </span>
            </div>

            <FuelAvailabilityVotes
              pumpId={pump.id}
              companyId={pump.company_id}
              stateId={pump.state_id}
              fuels={fuels}
            />
          </section>

          {/* Services */}
          <section className="rounded-2xl border bg-card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Wrench className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold">
                    Services & amenities
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Facilities reported at this station
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                {services.length} listed
              </span>
            </div>

            {services.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {services.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center gap-3 rounded-xl border bg-background p-3.5 text-sm font-medium transition-colors hover:border-primary/40"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                    <span className="truncate">{service.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed bg-muted/20 p-6 text-center text-sm text-muted-foreground">
                No service information available yet.
              </div>
            )}
          </section>
        </div>

        {/* Sticky Sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {/* Map preview */}
          {coordsOk && (
            <section className="overflow-hidden rounded-2xl border bg-card">
              <div className="p-2">
                <PumpMap
                  heightClassName="h-56"
                  pumps={[
                    {
                      id: pump.id,
                      name: pump.name,
                      address: pump.address,
                      latitude: pump.latitude,
                      longitude: pump.longitude,
                      company: {
                        id: company?.id ?? "",
                        name: company?.name ?? "Station",
                        logoUrl: company?.logoUrl,
                      },
                      city: {
                        id: city?.id ?? "",
                        name: city?.name ?? "",
                      },
                      fuels,
                      services,
                      isVerified: data.isVerified,
                    },
                  ]}
                />
              </div>

              {directionsUrl && (
                <div className="border-t p-3">
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-muted px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    Open in Google Maps
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </section>
          )}

          {/* Quick summary stats */}
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="text-sm font-semibold">Station snapshot</h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border bg-background p-3.5 transition-colors hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">Fuels</p>
                  <Fuel className="h-3.5 w-3.5 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-bold tracking-tight">
                  {fuels.length}
                </p>
              </div>
              <div className="rounded-xl border bg-background p-3.5 transition-colors hover:border-primary/40">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">Amenities</p>
                  <Wrench className="h-3.5 w-3.5 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-bold tracking-tight">
                  {services.length}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-2.5 border-t pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">City</dt>
                <dd className="font-medium">{city?.name ?? "—"}</dd>
              </div>
              {pump.postal_code && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Postal code</dt>
                  <dd className="font-medium">{pump.postal_code}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Status</dt>
                <dd className="font-medium text-emerald-600 dark:text-emerald-400">
                  {data.isVerified ? "Verified" : "Unverified"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Report */}
          <section className="rounded-2xl border bg-card p-5">
            <h2 className="text-sm font-semibold">Spot something wrong?</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Help keep FuelFinder accurate by flagging closed stations or
              incorrect info.
            </p>
            <div className="mt-4 space-y-2.5">
              <SuggestEditButton
                pumpId={pump.id}
                currentValues={{
                  name: pump.name,
                  address: pump.address,
                  phone: pump.phone,
                  postal_code: pump.postal_code,
                  maps_url: pump.maps_url,
                  description: pump.description,
                }}
              />
              <ReportPumpButton pumpId={pump.id} />
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
