"use client";

import { useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/feedback";
import { expenseService } from "@/services/expense-service";
import { useAsyncData } from "@/hooks/use-api";

export default function EditExpensePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const expenses = useAsyncData(() => expenseService.getExpenses(), []);
  const expense = useMemo(() => expenses.data?.find((item) => item.id === params.id), [expenses.data, params.id]);

  return (
    <>
      <PageHeader title="Edit expense" description="Only expense owners can update expenses." />
      {expenses.loading ? <LoadingSkeleton rows={2} /> : expenses.error ? <ErrorState title="Could not load expense" description={expenses.error} onRetry={expenses.reload} /> : expense ? (
        <Card><ExpenseForm expense={expense} onSaved={() => router.push(`/expenses/${params.id}`)} /></Card>
      ) : <EmptyState title="Expense not found" description="The API docs do not expose GET /expenses/{id}; edit works for expenses returned by GET /expenses." />}
    </>
  );
}
