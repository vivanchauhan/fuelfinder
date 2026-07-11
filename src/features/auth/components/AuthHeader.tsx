import { Logo } from "@/components/ui/logo";

interface AuthHeaderProps {
  title: string;
  description: string;
}

export function AuthHeader({ title, description }: AuthHeaderProps) {
  return (
    <div className="mb-8 text-center">
      <div className="mb-6 flex justify-center">
        <Logo />
      </div>

      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>

      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
