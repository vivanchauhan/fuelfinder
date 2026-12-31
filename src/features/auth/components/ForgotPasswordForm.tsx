"use client";

import Link from "next/link";
import { useState } from "react";

import { Loader2 } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useForgotPassword } from "@/features/auth/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "../validation/forgot-password.schema";

export default function ForgotPasswordForm() {
  const forgotPassword = useForgotPassword();

  const [emailSent, setEmailSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  async function onSubmit(values: ForgotPasswordFormValues) {
    try {
      await forgotPassword.mutateAsync(values.email);

      setEmailSent(true);

      toast.success("Password reset email sent.");
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.toLowerCase().includes("rate limit")
      ) {
        toast.error(
          "You've requested too many reset emails. Please wait a few minutes before trying again.",
        );
        return;
      }

      toast.error(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    }
  }

  if (emailSent) {
    return (
      <div className="space-y-6 text-center">
        <p className="text-sm text-muted-foreground">
          We&apos;ve sent you a password reset email.
        </p>

        <Link href="/login">
          <Button className="w-full">Back to Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>

        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="john@example.com"
          disabled={forgotPassword.isPending}
          {...register("email")}
        />

        {errors.email && (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={forgotPassword.isPending}
      >
        {forgotPassword.isPending && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}

        {forgotPassword.isPending ? "Sending..." : "Send Reset Link"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Remember your password?{" "}
        <Link
          href="/login"
          className="font-medium text-primary hover:underline"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}
