import { requireAuth } from "@/lib/auth";

export default async function DashboardPage() {
  const { user } = await requireAuth();

  return (
    // page content
    <h1>Profile Page</h1>
  );
}
