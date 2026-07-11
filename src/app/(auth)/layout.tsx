import type { ReactNode } from "react";

import { AuthLayout } from "@/features/auth/components";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return <AuthLayout>{children}</AuthLayout>;
}
