import { AuthCard, AuthHeader } from "@/features/auth/components";
import { redirectIfAuthenticated } from "@/lib/auth";
import ForgotPasswordForm from "@/features/auth/components/ForgotPasswordForm";

export default async function ForgotPasswordPage() {
  await redirectIfAuthenticated();
  return (
    <AuthCard>
      <AuthHeader
        title="Forgot Password"
        description="Enter your email and we'll send you a password reset link."
      />

      <ForgotPasswordForm />
    </AuthCard>
  );
}
