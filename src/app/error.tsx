"use client";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>

        <p className="text-muted-foreground">{error.message}</p>

        <button onClick={reset} className="rounded-md border px-4 py-2">
          Try Again
        </button>
      </div>
    </main>
  );
}
