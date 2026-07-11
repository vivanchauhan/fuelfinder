import Link from "next/link";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
}

export function Logo({ className = "", iconOnly = false }: LogoProps) {
  return (
    <Link
      href="/dashboard"
      className={`inline-flex items-center gap-2.5 active:opacity-90 transition-opacity ${className}`}
    >
      {/* Logomark (Icon) */}
      <div className="flex h-9 w-9 items-center justify-center ">
        <img
          width="40"
          height="40"
          src="https://img.icons8.com/office/40/gas-station.png"
          alt="gas-station"
        />
      </div>

      {/* Logotype (Text Name) */}
      {!iconOnly && (
        <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-200">
          Fuelfinder
        </span>
      )}
    </Link>
  );
}
