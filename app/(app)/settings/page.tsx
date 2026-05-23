"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextInput } from "@/components/ui/input";
import { applyBackendErrors, useAsyncData } from "@/hooks/use-api";
import { getApiError } from "@/services/api-client";
import { authService } from "@/services/auth-service";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { profileSchema } from "@/validators/schemas";

type Values = z.infer<typeof profileSchema>;

export default function SettingsPage() {
  const setUser = useAuthStore((state) => state.setUser);
  const toast = useUiStore((state) => state.toast);
  const me = useAsyncData(() => authService.me(), []);
  const form = useForm<Values>({ resolver: zodResolver(profileSchema), defaultValues: { name: "" } });

  useEffect(() => {
    if (me.data) {
      setUser(me.data);
      form.reset({ name: me.data.name });
    }
  }, [form, me.data, setUser]);

  async function onSubmit(values: Values) {
    try {
      const user = await authService.updateMe(values);
      setUser(user);
      toast({ title: "Profile updated", variant: "success" });
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(form, apiError.validationErrors);
      toast({ title: "Could not update profile", description: apiError.message, variant: "error" });
    }
  }

  return (
    <>
      <PageHeader title="Settings" description="Manage your account details from the documented user endpoints." />
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Profile</h2>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 space-y-4">
            <TextInput label="Name" error={form.formState.errors.name?.message} {...form.register("name")} />
            <Button type="submit" isLoading={form.formState.isSubmitting}>Update profile</Button>
          </form>
        </Card>
        <Card>
          <h2 className="font-semibold">Account</h2>
          <div className="mt-4 space-y-3 text-sm">
            <p><span className="text-muted">Email:</span> {me.data?.email ?? "Loading..."}</p>
            <p><span className="text-muted">Role:</span> {me.data?.role ?? "Loading..."}</p>
            <p><span className="text-muted">Verified:</span> {me.data?.verified ? "Yes" : "No"}</p>
          </div>
        </Card>
      </div>
    </>
  );
}
