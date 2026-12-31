import Link from "next/link";
import { Fuel } from "lucide-react";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  href?: string;
}

export function Logo({
  className = "",
  iconOnly = false,
  href = "/",
}: LogoProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 transition-opacity hover:opacity-90 ${className}`}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <Fuel className="h-4 w-4" />
      </span>

      {!iconOnly && (
        <span className="text-lg font-bold tracking-tight text-foreground">
          FuelFinder
        </span>
      )}
    </Link>
  );
}
