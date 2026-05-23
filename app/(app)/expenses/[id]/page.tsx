"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Edit, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/feedback";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { getApiError } from "@/services/api-client";
import { expenseService } from "@/services/expense-service";
import { useUiStore } from "@/stores/ui-store";
import { useAsyncData } from "@/hooks/use-api";

export default function ExpenseDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useUiStore((state) => state.toast);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const expenses = useAsyncData(() => expenseService.getExpenses(), []);
  const expense = useMemo(() => expenses.data?.find((item) => item.id === params.id), [expenses.data, params.id]);

  async function onDelete() {
    setDeleting(true);
    try {
      await expenseService.deleteExpense(params.id);
      toast({ title: "Expense deleted", variant: "success" });
      router.replace("/expenses");
    } catch (error) {
      toast({ title: "Could not delete expense", description: getApiError(error).message, variant: "error" });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Expense details"
        description="Loaded from the documented expense list endpoint."
        actions={<><Link href={`/expenses/${params.id}/edit`}><Button variant="secondary"><Edit className="h-4 w-4" />Edit</Button></Link><Button variant="danger" onClick={() => setConfirmOpen(true)}><Trash2 className="h-4 w-4" />Delete</Button></>}
      />
      {expenses.loading ? <LoadingSkeleton rows={2} /> : expenses.error ? <ErrorState title="Could not load expense" description={expenses.error} onRetry={expenses.reload} /> : expense ? (
        <Card className="space-y-4">
          <div><p className="text-sm text-muted">Description</p><p className="text-lg font-semibold">{expense.description}</p></div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><p className="text-sm text-muted">Amount</p><p className="font-semibold">{formatCurrency(expense.amount)}</p></div>
            <div><p className="text-sm text-muted">Category</p><p className="font-semibold">{expense.category?.name ?? "Uncategorized"}</p></div>
            <div><p className="text-sm text-muted">Date</p><p className="font-semibold">{formatDateTime(expense.expenseDate)}</p></div>
          </div>
        </Card>
      ) : <EmptyState title="Expense not found" description="The API docs do not expose a single expense endpoint, so this page can only resolve expenses returned by GET /expenses." />}
      <ConfirmDialog open={confirmOpen} title="Delete expense?" description="This action cannot be undone." onCancel={() => setConfirmOpen(false)} onConfirm={onDelete} isLoading={deleting} />
    </>
  );
}
