"use client";

import Image from "next/image";
import Link from "next/link";
import { use, useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Fuel,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import {
  AdminPumpEditForm,
  AdminPumpPhotoManager,
  DeletePumpButton,
  RestorePumpButton,
  VerificationActions,
} from "@/features/admin";

import { useAdminPumpDetails } from "@/features/admin/hooks/queries";

import { PumpGallery } from "@/features/pumps/components";

interface AdminPumpReviewPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function AdminPumpReviewPage({
  params,
}: AdminPumpReviewPageProps) {
  const { id } = use(params);

  const [isEditing, setIsEditing] = useState(false);

  const { data, isLoading, error } = useAdminPumpDetails(id);

  if (isLoading) {
    return (
      <main className="p-6">
        <div className="space-y-6">
          <div className="h-5 w-32 animate-pulse rounded bg-muted" />

          <div className="h-9 w-72 animate-pulse rounded bg-muted" />

          <div className="aspect-video animate-pulse rounded-xl bg-muted" />
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="p-6">
        <Link
          href="/admin/verification"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Verification
        </Link>

        <div className="mt-6 rounded-xl border bg-background p-8 text-center">
          <h1 className="text-xl font-semibold">Pump not found</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            The pump could not be loaded.
          </p>
        </div>
      </main>
    );
  }

  const { pump, company, city, fuels, services, photos } = data;

  const isPending = pump.status === "pending";
  const isVerified = pump.status === "verified";
  const isHidden = pump.status === "hidden";

  return (
    <main className="p-6">
      <div className="mx-auto w-full max-w-5xl">
        {/* Back */}
        <Link
          href="/admin/verification"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Verification
        </Link>

        {/* Header */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{pump.name}</h1>

              <StatusBadge status={pump.status} />
            </div>

            <p className="mt-2 text-sm text-muted-foreground">
              {isEditing
                ? "Edit and correct the station information."
                : "Review this station submission before making a decision."}
            </p>
          </div>

          {/* Header actions */}
          {!isEditing && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
              >
                <Pencil className="h-4 w-4" />
                Edit details
              </button>

              {isPending && <VerificationActions pumpId={id} />}
            </div>
          )}
        </div>

        {/* Edit mode */}
        {isEditing ? (
          <div className="mt-8">
            <AdminPumpEditForm
              data={data}
              onCancel={() => setIsEditing(false)}
              onSaved={() => setIsEditing(false)}
            />
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            {/* Photos */}
            <section>
              <h2 className="mb-4 text-xl font-semibold">Photos</h2>

              <PumpGallery
                pumpId={pump.id}
                pumpName={pump.name}
                isVerified={isVerified}
              />
            </section>

            {/* Admin Photo Management */}
            <AdminPumpPhotoManager pumpId={pump.id} photos={photos} />

            {/* Basic information */}
            <section className="rounded-xl border bg-background p-5">
              <h2 className="mb-5 text-xl font-semibold">
                Station information
              </h2>

              <div className="space-y-4">
                <InfoRow label="Station name" value={pump.name} />

                <InfoRow label="Address" value={pump.address} />

                <InfoRow label="City" value={city?.name ?? "—"} />

                <InfoRow label="Postal code" value={pump.postal_code ?? "—"} />

                <InfoRow label="Phone" value={pump.phone ?? "—"} />

                <InfoRow label="Description" value={pump.description ?? "—"} />

                <InfoRow label="Google Maps URL" value={pump.maps_url ?? "—"} />
              </div>
            </section>

            {/* Fuels */}
            <section className="rounded-xl border bg-background p-5">
              <div className="mb-4 flex items-center gap-2">
                <Fuel className="h-5 w-5" />

                <h2 className="text-xl font-semibold">Available fuels</h2>
              </div>

              {fuels.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {fuels.map((fuel) => (
                    <div
                      key={fuel.id}
                      className="rounded-lg border px-4 py-2.5"
                    >
                      {fuel.name}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No fuel information.
                </p>
              )}
            </section>

            {/* Services */}
            <section className="rounded-xl border bg-background p-5">
              <h2 className="mb-4 text-xl font-semibold">
                Services & amenities
              </h2>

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
                  No service information.
                </p>
              )}
            </section>

            {/* Company */}
            {company && (
              <section className="rounded-xl border bg-background p-5">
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
                  </div>
                </div>
              </section>
            )}

            {/* Location */}
            <section className="rounded-xl border bg-background p-5">
              <h2 className="mb-4 font-semibold">Location</h2>

              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />

                <div>
                  <p className="text-sm">{pump.address}</p>

                  {city && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {city.name}
                    </p>
                  )}

                  {pump.postal_code && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {pump.postal_code}
                    </p>
                  )}

                  <div className="mt-3 grid gap-1 text-sm">
                    <p>
                      <span className="text-muted-foreground">Latitude:</span>{" "}
                      {pump.latitude ?? "—"}
                    </p>

                    <p>
                      <span className="text-muted-foreground">Longitude:</span>{" "}
                      {pump.longitude ?? "—"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Contact */}
            {pump.phone && (
              <section className="rounded-xl border bg-background p-5">
                <h2 className="mb-4 font-semibold">Contact</h2>

                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />

                  {pump.phone}
                </div>
              </section>
            )}

            {/* Submission */}
            <section className="rounded-xl border bg-background p-5">
              <h2 className="mb-4 font-semibold">Submission</h2>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Status</dt>

                  <dd className="font-medium capitalize">{pump.status}</dd>
                </div>

                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Submitted</dt>

                  <dd className="font-medium">
                    {pump.created_at
                      ? new Date(pump.created_at).toLocaleDateString()
                      : "—"}
                  </dd>
                </div>

                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Active</dt>

                  <dd className="font-medium">
                    {pump.is_active ? "Yes" : "No"}
                  </dd>
                </div>

                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Verified at</dt>

                  <dd className="font-medium">
                    {pump.verified_at
                      ? new Date(pump.verified_at).toLocaleString()
                      : "—"}
                  </dd>
                </div>

                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Verified by</dt>

                  <dd className="font-medium">{pump.verified_by ?? "—"}</dd>
                </div>
              </dl>
            </section>

            {/* Current status */}
            {!isPending && (
              <section className="rounded-xl border bg-background p-5">
                <div className="flex items-center gap-2">
                  {isVerified ? (
                    <ShieldCheck className="h-5 w-5 text-green-600" />
                  ) : isHidden ? (
                    <XCircle className="h-5 w-5 text-destructive" />
                  ) : (
                    <Clock3 className="h-5 w-5 text-yellow-600" />
                  )}

                  <p className="font-medium">
                    {isVerified
                      ? "This pump has been verified."
                      : isHidden
                        ? "This pump has been rejected."
                        : `This pump is ${pump.status}.`}
                  </p>
                </div>
              </section>
            )}
            {/* Danger zone / Restore soft-deleted pump */}
            {(() => {
              const pumpWithDeletion = pump as typeof pump & {
                deletion_requested_at?: string | null;
                deletion_reason?: string | null;
              };

              if (pumpWithDeletion.deletion_requested_at) {
                return (
                  <section className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="font-semibold text-amber-600 dark:text-amber-400">
                          Scheduled for permanent deletion
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Removed on{" "}
                          {new Date(
                            pumpWithDeletion.deletion_requested_at,
                          ).toLocaleString()}
                          . Will be permanently deleted after 14 days unless
                          restored.
                        </p>
                        {pumpWithDeletion.deletion_reason && (
                          <p className="mt-2 text-sm">
                            <span className="font-medium">Reason: </span>
                            {pumpWithDeletion.deletion_reason}
                          </p>
                        )}
                      </div>

                      <RestorePumpButton
                        pumpId={pump.id}
                        pumpName={pump.name}
                      />
                    </div>
                  </section>
                );
              }

              return (
                <section className="rounded-xl border border-destructive/30 bg-background p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h2 className="font-semibold text-destructive">
                        Danger zone
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Remove this pump from public listings immediately and
                        schedule permanent deletion in 14 days.
                      </p>
                    </div>

                    <DeletePumpButton pumpId={pump.id} pumpName={pump.name} />
                  </div>
                </section>
              );
            })()}
          </div>
        )}
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "verified") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Verified
      </span>
    );
  }

  if (status === "hidden") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-medium text-red-700">
        <XCircle className="h-3.5 w-3.5" />
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700">
      <Clock3 className="h-3.5 w-3.5" />
      Pending
    </span>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b pb-3 last:border-0 last:pb-0">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 break-words text-sm">{value}</p>
    </div>
  );
}
