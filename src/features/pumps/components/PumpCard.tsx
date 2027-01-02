import Image from "next/image";
import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Fuel, MapPin, ShieldCheck, Wrench } from "lucide-react";

import { formatDistanceKm } from "@/lib/utils/distance";
import { isEthanolFreePetrol } from "@/lib/utils/fuel-badges";

import type { PumpCardData } from "../types/pump-card";

interface PumpCardProps {
  pump: PumpCardData;
}

export function PumpCard({ pump }: PumpCardProps) {
  const hasEthanolFree = pump.fuels.some(isEthanolFreePetrol);

  return (
    <Link href={`/pumps/${pump.id}`} className="group block">
      <Card className="h-full overflow-hidden transition-all duration-200 group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-lg">
        {/* Cover image */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
          {pump.coverPhoto ? (
            <Image
              src={pump.coverPhoto}
              alt={pump.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Fuel className="h-10 w-10 text-muted-foreground" />
            </div>
          )}

          {hasEthanolFree && (
            <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              E0 Pure Petrol
            </div>
          )}

          {pump.isVerified && (
            <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-background/95 px-2.5 py-1 text-xs font-medium shadow-sm backdrop-blur">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Verified
            </div>
          )}

          {typeof pump.distanceKm === "number" && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-background/95 px-2.5 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur">
              <MapPin className="h-3 w-3" />
              {formatDistanceKm(pump.distanceKm)}
            </div>
          )}
        </div>

        {/* Station information */}
        <CardHeader className="pb-3">
          <div className="flex items-start gap-3">
            {pump.company.logoUrl ? (
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border bg-background">
                <Image
                  src={pump.company.logoUrl}
                  alt={pump.company.name}
                  fill
                  className="object-contain p-1"
                  sizes="40px"
                />
              </div>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Fuel className="h-5 w-5 text-muted-foreground" />
              </div>
            )}

            <div className="min-w-0">
              <CardTitle className="line-clamp-1 text-base">
                {pump.name}
              </CardTitle>

              <CardDescription className="mt-1">
                {pump.company.name}
              </CardDescription>
            </div>
          </div>

          <CardDescription className="mt-2 flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />

            <span className="line-clamp-2">
              {pump.address}, {pump.city.name}
            </span>
          </CardDescription>
        </CardHeader>

        {/* Fuels + services */}
        <CardContent className="space-y-4">
          {pump.fuels.length > 0 && (
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Fuel className="h-3.5 w-3.5" />
                Fuels
              </div>

              <div className="flex flex-wrap gap-1.5">
                {pump.fuels.map((fuel) => (
                  <span
                    key={fuel.id}
                    className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium"
                  >
                    {fuel.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {pump.services.length > 0 && (
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Wrench className="h-3.5 w-3.5" />
                Services
              </div>

              <div className="flex flex-wrap gap-1.5">
                {pump.services.slice(0, 4).map((service) => (
                  <span
                    key={service.id}
                    className="rounded-full border px-2.5 py-1 text-xs"
                  >
                    {service.name}
                  </span>
                ))}

                {pump.services.length > 4 && (
                  <span className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground">
                    +{pump.services.length - 4} more
                  </span>
                )}
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter>
          <span className="text-sm font-medium text-primary">
            View station →
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
