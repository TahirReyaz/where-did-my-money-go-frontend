"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextInput } from "@/components/ui/input";
import { getApiError } from "@/services/api-client";
import { authService } from "@/services/auth-service";
import { useUiStore } from "@/stores/ui-store";
import { resendVerificationSchema, verifyEmailSchema } from "@/validators/schemas";

export default function VerifyEmailPage() {
  const toast = useUiStore((state) => state.toast);
  const verifyForm = useForm<z.infer<typeof verifyEmailSchema>>({ resolver: zodResolver(verifyEmailSchema), defaultValues: { token: "" } });
  const resendForm = useForm<z.infer<typeof resendVerificationSchema>>({ resolver: zodResolver(resendVerificationSchema), defaultValues: { email: "" } });

  async function verify(values: z.infer<typeof verifyEmailSchema>) {
    try {
      await authService.verifyEmail(values.token);
      toast({ title: "Email verified", variant: "success" });
    } catch (error) {
      toast({ title: "Verification failed", description: getApiError(error).message, variant: "error" });
    }
  }

  async function resend(values: z.infer<typeof resendVerificationSchema>) {
    try {
      await authService.resendVerification(values.email);
      toast({ title: "Verification email sent", variant: "success" });
    } catch (error) {
      toast({ title: "Could not resend email", description: getApiError(error).message, variant: "error" });
    }
  }

  return (
    <Card>
      <h1 className="text-2xl font-semibold tracking-tight">Email verification</h1>
      <form onSubmit={verifyForm.handleSubmit(verify)} className="mt-6 space-y-4">
        <TextInput label="Verification token" error={verifyForm.formState.errors.token?.message} {...verifyForm.register("token")} />
        <Button className="w-full" type="submit" isLoading={verifyForm.formState.isSubmitting}>Verify email</Button>
      </form>
      <div className="my-6 h-px bg-border" />
      <form onSubmit={resendForm.handleSubmit(resend)} className="space-y-4">
        <TextInput label="Email" type="email" error={resendForm.formState.errors.email?.message} {...resendForm.register("email")} />
        <Button className="w-full" variant="secondary" type="submit" isLoading={resendForm.formState.isSubmitting}>Resend verification</Button>
      </form>
      <p className="mt-4 text-center text-sm"><Link href="/login" className="text-primary">Back to login</Link></p>
    </Card>
  );
}
