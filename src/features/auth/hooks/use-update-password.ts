import { useMutation } from "@tanstack/react-query";

import { updatePassword } from "../api/update-password";

export function useUpdatePassword() {
  return useMutation({
    mutationFn: updatePassword,
  });
}
