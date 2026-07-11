import { AuthCard, AuthHeader } from "@/features/auth/components";
import RegisterForm from "@/features/auth/components/RegisterForm";
import { redirectIfAuthenticated } from "@/lib/auth";

export default async function RegisterPage() {
  await redirectIfAuthenticated();
  return (
    <AuthCard>
      <AuthHeader
        title="Create Account"
        description="Join FuelFinder and start discovering fuel stations."
      />

      <RegisterForm />
    </AuthCard>
  );
}
