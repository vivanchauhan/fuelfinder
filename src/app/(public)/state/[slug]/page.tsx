import type { Metadata } from "next";

import { StationBrowseGrid } from "@/components/shared/StationBrowseGrid";
import { createClient } from "@/lib/supabase/server";

interface StatePageProps {
  params: Promise<{ slug: string }>;
}

function slugToName(slug: string) {
  return decodeURIComponent(slug).replace(/-/g, " ").trim();
}

export async function generateMetadata({
  params,
}: StatePageProps): Promise<Metadata> {
  const { slug } = await params;
  const stateName = slugToName(slug);

  return {
    title: `Fuel Stations in ${stateName} | FuelFinder`,
    description: `Find verified fuel stations across ${stateName} on FuelFinder.`,
  };
}

export default async function StatePage({ params }: StatePageProps) {
  const { slug } = await params;
  const stateName = slugToName(slug);
  const supabase = await createClient();

  const { data: state } = await supabase
    .from("states")
    .select("id, name")
    .ilike("name", stateName)
    .maybeSingle();

  const { data: pumps = [] } = state
    ? await supabase
        .from("pumps")
        .select("id, name, address, status")
        .eq("state_id", state.id)
        .eq("is_active", true)
        .eq("status", "verified")
        .order("name", { ascending: true })
    : { data: [] };

  const displayName = state?.name ?? stateName;

  return (
    <StationBrowseGrid
      title={`Fuel stations in ${displayName}`}
      description={`${pumps?.length ?? 0} verified stations listed in ${displayName}.`}
      pumps={pumps ?? []}
    />
  );
}
