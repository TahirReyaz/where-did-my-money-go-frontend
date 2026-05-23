"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { registerSchema } from "@/validators/schemas";

type FormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const toast = useUiStore((state) => state.toast);
  const form = useForm<FormValues>({ resolver: zodResolver(registerSchema), defaultValues: { name: "", email: "", password: "" } });

  async function onSubmit(values: FormValues) {
    try {
      const session = await authService.register(values);
      setSession(session);
      toast({ title: "Account created", variant: "success" });
      router.replace("/dashboard");
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(form, apiError.validationErrors);
      toast({ title: "Registration failed", description: apiError.message, variant: "error" });
    }
  }

  return (
    <Card>
      <h1 className="text-2xl font-semibold tracking-tight">Create account</h1>
      <p className="mt-1 text-sm text-muted">Track personal and shared spending with one secure account.</p>
      <form onSubmit={form.handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <TextInput label="Name" autoComplete="name" error={form.formState.errors.name?.message} {...form.register("name")} />
        <TextInput label="Email" type="email" autoComplete="email" error={form.formState.errors.email?.message} {...form.register("email")} />
        <TextInput label="Password" type="password" autoComplete="new-password" error={form.formState.errors.password?.message} {...form.register("password")} />
        <Button className="w-full" type="submit" isLoading={form.formState.isSubmitting}>Create account</Button>
      </form>
      <p className="mt-4 text-center text-sm text-muted">
        Already have an account? <Link href="/login" className="font-medium text-primary">Sign in</Link>
      </p>
    </Card>
  );
}
