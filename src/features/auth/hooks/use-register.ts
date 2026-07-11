import { useMutation } from "@tanstack/react-query";

import { signUp } from "../api/sign-up";

export function useRegister() {
  return useMutation({
    mutationFn: signUp,
  });
}
