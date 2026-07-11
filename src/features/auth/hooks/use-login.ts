import { useMutation } from "@tanstack/react-query";

import { signIn } from "../api/sign-in";

export function useLogin() {
  return useMutation({
    mutationFn: signIn,
  });
}
