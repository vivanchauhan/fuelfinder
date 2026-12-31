"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Map, { Marker, NavigationControl, Popup } from "react-map-gl/mapbox";
import { Fuel, MapPin } from "lucide-react";

import "mapbox-gl/dist/mapbox-gl.css";

import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  isMapboxConfigured,
  MAPBOX_STYLE,
  MAPBOX_TOKEN,
} from "@/lib/mapbox";
import {
  formatDistanceKm,
  hasValidCoordinates,
} from "@/lib/utils/distance";
import type { PumpDiscoveryData } from "@/types/pump-discovery";

interface PumpMapProps {
  pumps: PumpDiscoveryData[];
  heightClassName?: string;
}

export function PumpMap({
  pumps,
  heightClassName = "h-[540px]",
}: PumpMapProps) {
  const [selectedPump, setSelectedPump] = useState<PumpDiscoveryData | null>(
    null,
  );

  const mappablePumps = useMemo(
    () =>
      pumps.filter(
        (pump): pump is PumpDiscoveryData & { latitude: number; longitude: number } =>
          hasValidCoordinates(pump.latitude, pump.longitude) &&
          typeof pump.longitude === "number",
      ),
    [pumps],
  );

  const initialCenter = useMemo(() => {
    if (!mappablePumps.length) return DEFAULT_MAP_CENTER;
    return {
      latitude: mappablePumps[0].latitude,
      longitude: mappablePumps[0].longitude,
    };
  }, [mappablePumps]);

  if (!isMapboxConfigured) {
    return (
      <div
        className={`flex ${heightClassName} items-center justify-center rounded-xl border border-dashed bg-muted/30 p-8 text-center`}
      >
        <div className="max-w-md space-y-2">
          <MapPin className="mx-auto h-8 w-8 text-muted-foreground" />
          <h3 className="font-semibold">Map view needs a Mapbox token</h3>
          <p className="text-sm text-muted-foreground">
            Add <code className="rounded bg-muted px-1.5 py-0.5 text-xs">NEXT_PUBLIC_MAPBOX_TOKEN</code> to{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs">.env.local</code>{" "}
            to enable the interactive map.
          </p>
          <p className="text-xs text-muted-foreground">
            {mappablePumps.length} of {pumps.length} stations have coordinates.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative ${heightClassName} overflow-hidden rounded-xl border bg-muted`}
    >
      <Map
        mapboxAccessToken={MAPBOX_TOKEN}
        initialViewState={{
          latitude: initialCenter.latitude,
          longitude: initialCenter.longitude,
          zoom: mappablePumps.length ? DEFAULT_MAP_ZOOM : 4,
        }}
        mapStyle={MAPBOX_STYLE}
        style={{ width: "100%", height: "100%" }}
      >
        <NavigationControl position="top-right" />

        {mappablePumps.map((pump) => (
          <Marker
            key={pump.id}
            latitude={pump.latitude}
            longitude={pump.longitude}
            anchor="bottom"
            onClick={(event) => {
              event.originalEvent.stopPropagation();
              setSelectedPump(pump);
            }}
          >
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-primary text-primary-foreground shadow-md transition-transform hover:scale-110"
              aria-label={`View ${pump.name}`}
            >
              <Fuel className="h-4 w-4" />
            </button>
          </Marker>
        ))}

        {selectedPump &&
          typeof selectedPump.latitude === "number" &&
          typeof selectedPump.longitude === "number" && (
            <Popup
              latitude={selectedPump.latitude}
              longitude={selectedPump.longitude}
              anchor="top"
              closeOnClick={false}
              onClose={() => setSelectedPump(null)}
            >
              <div className="min-w-[180px] space-y-1 p-1">
                <p className="text-sm font-semibold text-foreground">
                  {selectedPump.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {selectedPump.company.name} • {selectedPump.city.name}
                </p>
                {typeof selectedPump.distanceKm === "number" && (
                  <p className="text-xs font-medium text-primary">
                    {formatDistanceKm(selectedPump.distanceKm)}
                  </p>
                )}
                <Link
                  href={`/pumps/${selectedPump.id}`}
                  className="inline-block pt-1 text-xs font-medium text-primary hover:underline"
                >
                  View station →
                </Link>
              </div>
            </Popup>
          )}
      </Map>
    </div>
  );
}
