"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { SelectInput, TextInput } from "@/components/ui/input";
import { applyBackendErrors, useAsyncData } from "@/hooks/use-api";
import { toIsoDateTime } from "@/lib/utils";
import { getApiError } from "@/services/api-client";
import { expenseService } from "@/services/expense-service";
import { useUiStore } from "@/stores/ui-store";
import type { Expense } from "@/types/api";
import { expenseSchema } from "@/validators/schemas";

type FormValues = z.infer<typeof expenseSchema>;

export function ExpenseForm({
  expense,
  onSaved
}: {
  expense?: Expense;
  onSaved?: (expense?: Expense) => void;
}) {
  const toast = useUiStore((state) => state.toast);
  const categories = useAsyncData(() => expenseService.getCategories(), []);
  const form = useForm<FormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      amount: expense ? String(expense.amount) : "",
      description: expense?.description ?? "",
      expenseDate: expense ? toIsoDateTime(expense.expenseDate) : toIsoDateTime(new Date().toISOString()),
      categoryId: expense?.category?.id ?? "",
      tripId: ""
    }
  });

  useEffect(() => {
    if (expense) {
      form.reset({
        amount: String(expense.amount),
        description: expense.description,
        expenseDate: toIsoDateTime(expense.expenseDate),
        categoryId: expense.category?.id ?? "",
        tripId: ""
      });
    }
  }, [expense, form]);

  async function onSubmit(values: FormValues) {
    const body = {
      amount: values.amount,
      description: values.description,
      expenseDate: new Date(values.expenseDate).toISOString(),
      categoryId: values.categoryId || undefined,
      tripId: values.tripId || undefined
    };
    try {
      const saved = expense
        ? await expenseService.updateExpense(expense.id, {
            amount: body.amount,
            description: body.description,
            expenseDate: body.expenseDate,
            categoryId: body.categoryId
          })
        : await expenseService.createExpense(body);
      toast({ title: expense ? "Expense updated" : "Expense added", variant: "success" });
      onSaved?.(saved);
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(form, apiError.validationErrors);
      toast({ title: "Could not save expense", description: apiError.message, variant: "error" });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
      <TextInput label="Amount" inputMode="decimal" error={form.formState.errors.amount?.message} {...form.register("amount")} />
      <TextInput label="Expense date" type="datetime-local" error={form.formState.errors.expenseDate?.message} {...form.register("expenseDate")} />
      <TextInput className="sm:col-span-2" label="Description" error={form.formState.errors.description?.message} {...form.register("description")} />
      <SelectInput label="Category" error={form.formState.errors.categoryId?.message} {...form.register("categoryId")}>
        <option value="">Default others</option>
        {(categories.data ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </SelectInput>
      {!expense ? (
        <TextInput label="Trip ID" placeholder="Optional UUID" error={form.formState.errors.tripId?.message} {...form.register("tripId")} />
      ) : null}
      <div className="sm:col-span-2">
        <Button type="submit" isLoading={form.formState.isSubmitting}>{expense ? "Update expense" : "Add expense"}</Button>
      </div>
    </form>
  );
}
