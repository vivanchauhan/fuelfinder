import Link from "next/link";
import { Compass, Fuel } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/20 px-4">
      <div className="w-full max-w-md rounded-xl border bg-background p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Fuel className="h-6 w-6" />
        </div>

        <p className="mt-4 text-sm font-semibold text-primary">404</p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Page not found
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/explore"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Compass className="h-4 w-4" />
            Explore stations
          </Link>

          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
          >
            Back home
          </Link>
        </div>
      </div>
    </main>
  );
}
