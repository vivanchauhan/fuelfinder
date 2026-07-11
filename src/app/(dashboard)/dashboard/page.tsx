import { requireAuth } from "@/lib/auth";
import { UserMenu } from "@/features/auth/components";
export default async function DashboardPage() {
  const { user } = await requireAuth();

  return (
    <div className="p-8">
      <UserMenu />
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <p className="mt-4">Welcome {user.email}</p>
    </div>
  );
}
