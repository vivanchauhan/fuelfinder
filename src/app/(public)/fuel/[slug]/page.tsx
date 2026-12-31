import type { Metadata } from "next";

import { StationBrowseGrid } from "@/components/shared/StationBrowseGrid";
import { createClient } from "@/lib/supabase/server";

interface FuelPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: FuelPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: fuel } = await supabase
    .from("fuel_types")
    .select("name")
    .eq("slug", slug)
    .maybeSingle();

  const name = fuel?.name ?? slug.replace(/-/g, " ");

  return {
    title: `${name} Stations | FuelFinder`,
    description: `Find verified fuel stations offering ${name} near you.`,
  };
}

export default async function FuelPage({ params }: FuelPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: fuel } = await supabase
    .from("fuel_types")
    .select("id, name")
    .eq("slug", slug)
    .maybeSingle();

  let pumps: { id: string; name: string; address: string; status: string }[] =
    [];

  if (fuel) {
    const { data: links = [] } = await supabase
      .from("pump_fuels")
      .select("pump_id")
      .eq("fuel_type_id", fuel.id);

    const pumpIds = [...new Set((links ?? []).map((link) => link.pump_id))];

    if (pumpIds.length > 0) {
      const { data: found = [] } = await supabase
        .from("pumps")
        .select("id, name, address, status")
        .in("id", pumpIds)
        .eq("is_active", true)
        .eq("status", "verified")
        .order("name", { ascending: true });

      pumps = found ?? [];
    }
  }

  const displayName = fuel?.name ?? slug.replace(/-/g, " ");

  return (
    <StationBrowseGrid
      title={`${displayName} stations`}
      description={`${pumps.length} verified stations offering ${displayName}.`}
      pumps={pumps}
    />
  );
}
