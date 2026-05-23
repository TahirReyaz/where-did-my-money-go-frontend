"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/feedback";
import { TextInput } from "@/components/ui/input";
import { applyBackendErrors, useAsyncData } from "@/hooks/use-api";
import { canManageCategories } from "@/lib/utils";
import { getApiError } from "@/services/api-client";
import { expenseService } from "@/services/expense-service";
import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import type { ExpenseCategory } from "@/types/api";
import { categorySchema } from "@/validators/schemas";

type Values = z.infer<typeof categorySchema>;

export default function CategoriesPage() {
  const role = useAuthStore((state) => state.user?.role);
  const canManage = canManageCategories(role);
  const toast = useUiStore((state) => state.toast);
  const categories = useAsyncData(() => expenseService.getCategories(), []);
  const [editing, setEditing] = useState<ExpenseCategory | null>(null);
  const [deleting, setDeleting] = useState<ExpenseCategory | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const form = useForm<Values>({ resolver: zodResolver(categorySchema), defaultValues: { name: "" } });

  async function onSubmit(values: Values) {
    try {
      if (editing) await expenseService.updateCategory(editing.id, values);
      else await expenseService.createCategory(values);
      toast({ title: editing ? "Category updated" : "Category created", variant: "success" });
      setEditing(null);
      form.reset({ name: "" });
      await categories.reload();
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(form, apiError.validationErrors);
      toast({ title: "Could not save category", description: apiError.message, variant: "error" });
    }
  }

  async function onDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await expenseService.deleteCategory(deleting.id);
      toast({ title: "Category deleted", variant: "success" });
      setDeleting(null);
      await categories.reload();
    } catch (error) {
      toast({ title: "Could not delete category", description: getApiError(error).message, variant: "error" });
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Expense categories" description="Category write actions are visible only to OWNER and MODERATOR roles." />
      {canManage ? (
        <Card className="mb-5">
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <TextInput className="sm:w-80" label={editing ? "Update category" : "New category"} error={form.formState.errors.name?.message} {...form.register("name")} />
            <Button type="submit" isLoading={form.formState.isSubmitting}>{editing ? "Update" : "Create"}</Button>
            {editing ? <Button type="button" variant="secondary" onClick={() => { setEditing(null); form.reset({ name: "" }); }}>Cancel</Button> : null}
          </form>
        </Card>
      ) : null}
      {categories.loading ? <LoadingSkeleton rows={4} /> : categories.error ? <ErrorState title="Could not load categories" description={categories.error} onRetry={categories.reload} /> : categories.data?.length ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {categories.data.map((category) => (
            <Card key={category.id} className="flex items-center justify-between">
              <p className="font-medium">{category.name}</p>
              {canManage ? <div className="flex gap-2"><Button variant="secondary" onClick={() => { setEditing(category); form.reset({ name: category.name }); }}><Edit className="h-4 w-4" /></Button><Button variant="danger" onClick={() => setDeleting(category)}><Trash2 className="h-4 w-4" /></Button></div> : null}
            </Card>
          ))}
        </div>
      ) : <EmptyState title="No categories found" />}
      <ConfirmDialog open={Boolean(deleting)} title="Delete category?" description="This action is restricted by backend role checks and cannot be undone." onCancel={() => setDeleting(null)} onConfirm={onDelete} isLoading={deleteBusy} />
    </>
  );
}
