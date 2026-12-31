import Link from "next/link";
import { ArrowLeft, Fuel, MapPin, ShieldCheck } from "lucide-react";

interface StationBrowseItem {
  id: string;
  name: string;
  address: string;
  status: string;
}

interface StationBrowseGridProps {
  title: string;
  description: string;
  pumps: StationBrowseItem[];
}

export function StationBrowseGrid({
  title,
  description,
  pumps,
}: StationBrowseGridProps) {
  return (
    <main className="container mx-auto px-4 py-10">
      <Link
        href="/explore"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>

      {pumps.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-background p-12 text-center">
          <Fuel className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-medium">No verified stations found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Know a station here? Submit it to help grow the directory.
          </p>
          <Link
            href="/add-pump"
            className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Add a station
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {pumps.map((pump) => (
            <Link
              key={pump.id}
              href={`/pumps/${pump.id}`}
              className="group rounded-xl border bg-background p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold group-hover:text-primary">
                  {pump.name}
                </h2>
                {pump.status === "verified" && (
                  <ShieldCheck className="h-4 w-4 shrink-0 text-green-600" />
                )}
              </div>

              <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{pump.address}</span>
              </p>

              <p className="mt-4 text-xs font-medium text-primary">
                View station →
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
