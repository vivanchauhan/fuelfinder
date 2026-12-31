"use client";

import { useState } from "react";
import Map, { Marker, NavigationControl } from "react-map-gl/mapbox";
import { LocateFixed, MapPin } from "lucide-react";

import "mapbox-gl/dist/mapbox-gl.css";

import {
  DEFAULT_MAP_CENTER,
  isMapboxConfigured,
  MAPBOX_STYLE,
  MAPBOX_TOKEN,
} from "@/lib/mapbox";
import { Input } from "@/components/ui/input";

interface LocationPinPickerProps {
  latitude?: number;
  longitude?: number;
  onChange: (coords: { latitude: number; longitude: number }) => void;
}

export function LocationPinPicker({
  latitude,
  longitude,
  onChange,
}: LocationPinPickerProps) {
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const hasCoords =
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        onChange({
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
        });
        setLocating(false);
      },
      (error) => {
        setGeoError(error.message || "Could not get your current location.");
        setLocating(false);
      },
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold">Pin location</h3>
          <p className="text-sm text-muted-foreground">
            {isMapboxConfigured
              ? "Click on the map, use GPS, or enter coordinates."
              : "Use GPS or enter coordinates manually (add NEXT_PUBLIC_MAPBOX_TOKEN for interactive map)."}
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-50"
        >
          <LocateFixed className="h-4 w-4" />
          {locating ? "Locating..." : "Use current location"}
        </button>
      </div>

      {geoError && <p className="text-xs text-destructive">{geoError}</p>}

      {isMapboxConfigured && (
        <div className="h-72 overflow-hidden rounded-xl border bg-muted">
          <Map
            mapboxAccessToken={MAPBOX_TOKEN}
            initialViewState={{
              latitude: hasCoords ? latitude : DEFAULT_MAP_CENTER.latitude,
              longitude: hasCoords ? longitude : DEFAULT_MAP_CENTER.longitude,
              zoom: hasCoords ? 14 : 5,
            }}
            mapStyle={MAPBOX_STYLE}
            style={{ width: "100%", height: "100%" }}
            onClick={(event) => {
              onChange({
                latitude: Number(event.lngLat.lat.toFixed(6)),
                longitude: Number(event.lngLat.lng.toFixed(6)),
              });
            }}
          >
            <NavigationControl position="top-right" />

            {hasCoords && (
              <Marker
                latitude={latitude}
                longitude={longitude}
                anchor="bottom"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-primary text-primary-foreground shadow">
                  <MapPin className="h-4 w-4" />
                </div>
              </Marker>
            )}
          </Map>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Latitude
          </label>
          <Input
            type="number"
            step="any"
            placeholder="28.6139"
            value={latitude ?? ""}
            onChange={(event) => {
              const parsed = parseFloat(event.target.value);
              if (!Number.isNaN(parsed) && parsed >= -90 && parsed <= 90) {
                onChange({
                  latitude: parsed,
                  longitude: longitude ?? 0,
                });
              }
            }}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-muted-foreground">
            Longitude
          </label>
          <Input
            type="number"
            step="any"
            placeholder="77.2090"
            value={longitude ?? ""}
            onChange={(event) => {
              const parsed = parseFloat(event.target.value);
              if (!Number.isNaN(parsed) && parsed >= -180 && parsed <= 180) {
                onChange({
                  latitude: latitude ?? 0,
                  longitude: parsed,
                });
              }
            }}
          />
        </div>
      </div>
    </div>
  );
}
