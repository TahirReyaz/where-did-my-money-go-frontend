"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Edit, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/feedback";
import { SelectInput, TextInput } from "@/components/ui/input";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { getApiError } from "@/services/api-client";
import { expenseService } from "@/services/expense-service";
import { useUiStore } from "@/stores/ui-store";
import type { Expense } from "@/types/api";
import { useAsyncData } from "@/hooks/use-api";

export default function ExpensesPage() {
  const toast = useUiStore((state) => state.toast);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [pendingDelete, setPendingDelete] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);
  const categories = useAsyncData(() => expenseService.getCategories(), []);
  const expenses = useAsyncData(
    () => expenseService.getExpenses({
      categoryId: categoryId || undefined,
      startDate: startDate ? new Date(startDate).toISOString() : undefined,
      endDate: endDate ? new Date(endDate).toISOString() : undefined
    }),
    [categoryId, startDate, endDate]
  );

  const filtered = useMemo(() => {
    const query = search.toLowerCase();
    return (expenses.data ?? []).filter((expense) =>
      expense.description.toLowerCase().includes(query) || (expense.category?.name ?? "Uncategorized").toLowerCase().includes(query)
    );
  }, [expenses.data, search]);

  async function deleteExpense() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await expenseService.deleteExpense(pendingDelete.id);
      toast({ title: "Expense deleted", variant: "success" });
      setPendingDelete(null);
      await expenses.reload();
    } catch (error) {
      toast({ title: "Could not delete expense", description: getApiError(error).message, variant: "error" });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader title="Expenses" description="Filter, search, edit, and remove your personal expenses." actions={<Link href="/expenses/new"><Button><Plus className="h-4 w-4" />Add expense</Button></Link>} />
      <Card className="mb-5">
        <div className="grid gap-3 md:grid-cols-4">
          <TextInput label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
          <SelectInput label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All categories</option>
            {(categories.data ?? []).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </SelectInput>
          <TextInput label="Start date" type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <TextInput label="End date" type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </Card>
      {expenses.loading ? <LoadingSkeleton rows={5} /> : expenses.error ? <ErrorState title="Could not load expenses" description={expenses.error} onRetry={expenses.reload} /> : filtered.length ? (
        <div className="space-y-3">
          {filtered.map((expense) => (
            <Card key={expense.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Link href={`/expenses/${expense.id}`} className="min-w-0">
                <p className="font-semibold">{expense.description}</p>
                <p className="text-sm text-muted">{expense.category?.name ?? "Uncategorized"} · {formatDateTime(expense.expenseDate)}</p>
              </Link>
              <div className="flex items-center justify-between gap-2 sm:justify-end">
                <span className="font-semibold">{formatCurrency(expense.amount)}</span>
                <Link href={`/expenses/${expense.id}/edit`}><Button variant="secondary"><Edit className="h-4 w-4" /></Button></Link>
                <Button variant="danger" onClick={() => setPendingDelete(expense)}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </Card>
          ))}
        </div>
      ) : <EmptyState title="No expenses found" description="Try changing filters or add a new expense." />}
      <ConfirmDialog open={Boolean(pendingDelete)} title="Delete expense?" description="This removes the expense permanently." onCancel={() => setPendingDelete(null)} onConfirm={deleteExpense} isLoading={deleting} />
    </>
  );
}
