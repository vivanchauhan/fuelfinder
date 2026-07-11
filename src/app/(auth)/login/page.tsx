import { AuthCard, AuthHeader } from "@/features/auth/components";
import { redirectIfAuthenticated } from "@/lib/auth";
import LoginForm from "@/features/auth/components/LoginForm";

export default async function LoginPage() {
  await redirectIfAuthenticated();
  return (
    <AuthCard>
      <AuthHeader
        title="Welcome Back"
        description="Sign in to continue to FuelFinder."
      />

      <LoginForm />
    </AuthCard>
  );
}
