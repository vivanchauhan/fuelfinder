import Link from "next/link";

import { Logo } from "@/components/ui/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-muted/20">
      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div className="max-w-sm space-y-3">
            <Logo />
            <p className="text-sm leading-6 text-muted-foreground">
              Community-powered fuel station directory. Discover verified
              stations, check fuel availability, and help keep local data
              accurate.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div className="space-y-2.5">
              <p className="font-semibold">Discover</p>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Link href="/explore" className="hover:text-foreground">
                    Explore stations
                  </Link>
                </li>
                <li>
                  <Link href="/add-pump" className="hover:text-foreground">
                    Add a station
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold">Account</p>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Link href="/dashboard" className="hover:text-foreground">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/my-pumps" className="hover:text-foreground">
                    My submissions
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold">Access</p>
              <ul className="space-y-2 text-muted-foreground">
                <li>
                  <Link href="/login" className="hover:text-foreground">
                    Sign in
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-foreground">
                    Create account
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} FuelFinder. Built for drivers everywhere.
        </div>
      </div>
    </footer>
  );
}
