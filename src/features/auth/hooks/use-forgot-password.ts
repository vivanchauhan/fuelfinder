import { useMutation } from "@tanstack/react-query";

import { resetPassword } from "../api/reset-password";

export function useForgotPassword() {
  return useMutation({
    mutationFn: resetPassword,
  });
}
