import type { Metadata } from "next";

import { PumpList } from "@/features/pumps/components";

export const metadata: Metadata = {
  title: "Explore Fuel Stations",
  description:
    "Search and filter verified fuel stations by brand, city, fuel type, and services.",
};

export default function ExplorePage() {
  return (
    <main className="container mx-auto px-4 py-8">
      <PumpList />
    </main>
  );
}
