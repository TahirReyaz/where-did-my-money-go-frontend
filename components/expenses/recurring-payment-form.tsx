"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { SelectInput, TextInput } from "@/components/ui/input";
import { applyBackendErrors, useAsyncData } from "@/hooks/use-api";
import { getApiError } from "@/services/api-client";
import { expenseService } from "@/services/expense-service";
import { useUiStore } from "@/stores/ui-store";
import { recurringPaymentSchema } from "@/validators/schemas";

type Values = z.infer<typeof recurringPaymentSchema>;

export function RecurringPaymentForm() {
  const toast = useUiStore((state) => state.toast);
  const categories = useAsyncData(() => expenseService.getCategories(), []);
  const form = useForm<Values>({
    resolver: zodResolver(recurringPaymentSchema),
    defaultValues: { name: "", amount: "", frequency: "MONTHLY", nextRunDate: "", categoryId: "" }
  });

  async function onSubmit(values: Values) {
    try {
      await expenseService.createRecurringPayment({ ...values, nextRunDate: new Date(values.nextRunDate).toISOString() });
      form.reset();
      toast({ title: "Recurring payment created", variant: "success" });
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(form, apiError.validationErrors);
      toast({ title: "Could not create recurring payment", description: apiError.message, variant: "error" });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <TextInput label="Name" error={form.formState.errors.name?.message} {...form.register("name")} />
      <TextInput label="Amount" inputMode="decimal" error={form.formState.errors.amount?.message} {...form.register("amount")} />
      <SelectInput label="Frequency" error={form.formState.errors.frequency?.message} {...form.register("frequency")}>
        {["DAILY", "WEEKLY", "MONTHLY", "YEARLY"].map((frequency) => <option key={frequency} value={frequency}>{frequency}</option>)}
      </SelectInput>
      <TextInput label="Next run date" type="datetime-local" error={form.formState.errors.nextRunDate?.message} {...form.register("nextRunDate")} />
      <SelectInput label="Category" error={form.formState.errors.categoryId?.message} {...form.register("categoryId")}>
        <option value="">Select category</option>
        {(categories.data ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </SelectInput>
      <div className="sm:col-span-2">
        <Button type="submit" isLoading={form.formState.isSubmitting}>Create recurring payment</Button>
      </div>
    </form>
  );
}
