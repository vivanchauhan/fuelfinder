export const ETHANOL_FREE_PETROL_SLUGS = new Set([
  "xp100",
  "power100",
  "speed100",
  "shell-vpower-petrol",
]);

interface FuelSpecLike {
  slug?: string;
  ethanolPercentage?: number | null;
  octaneRating?: number | null;
}

/**
 * Returns true specifically for pure (0% ethanol) PETROL grades.
 * Checking `octaneRating` prevents Diesel / EV / Hydrogen from falsely matching.
 */
export function isEthanolFreePetrol(fuel: FuelSpecLike): boolean {
  if (fuel.slug && ETHANOL_FREE_PETROL_SLUGS.has(fuel.slug)) {
    return true;
  }

  return (
    typeof fuel.octaneRating === "number" &&
    typeof fuel.ethanolPercentage === "number" &&
    fuel.ethanolPercentage === 0
  );
}

export function getEthanolBadgeLabel(fuel: FuelSpecLike): string | null {
  if (isEthanolFreePetrol(fuel)) {
    return typeof fuel.octaneRating === "number"
      ? `E0 · ${fuel.octaneRating} Octane`
      : "E0 · Ethanol-Free";
  }

  if (typeof fuel.ethanolPercentage === "number" && fuel.ethanolPercentage > 0) {
    return `E${Math.round(fuel.ethanolPercentage)}`;
  }

  return null;
}
