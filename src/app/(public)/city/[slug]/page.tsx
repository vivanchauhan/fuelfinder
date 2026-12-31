import type { Metadata } from "next";

import { StationBrowseGrid } from "@/components/shared/StationBrowseGrid";
import { createClient } from "@/lib/supabase/server";

interface CityPageProps {
  params: Promise<{ slug: string }>;
}

function slugToName(slug: string) {
  return decodeURIComponent(slug).replace(/-/g, " ").trim();
}

export async function generateMetadata({
  params,
}: CityPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cityName = slugToName(slug);

  return {
    title: `Fuel Stations in ${cityName} | FuelFinder`,
    description: `Browse verified petrol, diesel, CNG, and EV fuel stations in ${cityName}.`,
  };
}

export default async function CityPage({ params }: CityPageProps) {
  const { slug } = await params;
  const cityName = slugToName(slug);
  const supabase = await createClient();

  const { data: city } = await supabase
    .from("cities")
    .select("id, name")
    .ilike("name", cityName)
    .maybeSingle();

  const { data: pumps = [] } = city
    ? await supabase
        .from("pumps")
        .select("id, name, address, status")
        .eq("city_id", city.id)
        .eq("is_active", true)
        .eq("status", "verified")
        .order("name", { ascending: true })
    : { data: [] };

  const displayName = city?.name ?? cityName;

  return (
    <StationBrowseGrid
      title={`Fuel stations in ${displayName}`}
      description={`${pumps?.length ?? 0} verified stations listed in ${displayName}.`}
      pumps={pumps ?? []}
    />
  );
}
