"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextInput } from "@/components/ui/input";
import { applyBackendErrors } from "@/hooks/use-api";
import { getApiError } from "@/services/api-client";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { loginSchema } from "@/validators/schemas";

type FormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  return (
    <Suspense fallback={<Card><p className="text-sm text-muted">Loading sign in...</p></Card>}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const setSession = useAuthStore((state) => state.setSession);
  const toast = useUiStore((state) => state.toast);
  const form = useForm<FormValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  async function onSubmit(values: FormValues) {
    try {
      const session = await authService.login(values);
      setSession(session);
      toast({ title: "Welcome back", variant: "success" });
      router.replace(params.get("next") ?? "/dashboard");
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(form, apiError.validationErrors);
      toast({ title: "Login failed", description: apiError.message, variant: "error" });
    }
  }

  return (
    <Card>
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-1 text-sm text-muted">Access your private finance workspace.</p>
      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <TextInput label="Email" type="email" autoComplete="email" error={form.formState.errors.email?.message} {...form.register("email")} />
        <TextInput label="Password" type="password" autoComplete="current-password" error={form.formState.errors.password?.message} {...form.register("password")} />
        <Button className="w-full" type="submit" isLoading={form.formState.isSubmitting}>Sign in</Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        New here? <Link href="/register" className="font-medium text-primary">Create account</Link>
      </p>
      <p className="mt-2 text-center text-sm">
        <Link href="/verify-email" className="text-muted hover:text-foreground">Verify or resend email</Link>
      </p>
    </Card>
  );
}
