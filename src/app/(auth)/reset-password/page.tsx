import { AuthCard, AuthHeader } from "@/features/auth/components";

import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <AuthCard>
      <AuthHeader
        title="Reset Password"
        description="Choose a new password for your account."
      />

      <ResetPasswordForm />
    </AuthCard>
  );
}
