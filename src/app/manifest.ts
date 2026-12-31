import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FuelFinder — Verified Fuel Stations",
    short_name: "FuelFinder",
    description:
      "Find verified petrol, diesel, CNG, and EV fuel stations near you with live availability votes and prices.",
    start_url: "/explore",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#f97316",
    orientation: "portrait",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
