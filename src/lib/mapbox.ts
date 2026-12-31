export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

export const isMapboxConfigured = Boolean(MAPBOX_TOKEN);

export const MAPBOX_STYLE = "mapbox://styles/mapbox/streets-v12";

export const DEFAULT_MAP_CENTER = {
  latitude: 28.6139,
  longitude: 77.209,
};

export const DEFAULT_MAP_ZOOM = 10;
