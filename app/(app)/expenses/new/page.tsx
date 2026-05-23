"use client";

import { useRouter } from "next/navigation";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";

export default function NewExpensePage() {
  const router = useRouter();
  return (
    <>
      <PageHeader title="Add expense" description="Create a personal expense. Category is optional and defaults to others on the backend." />
      <Card>
        <ExpenseForm onSaved={() => router.push("/expenses")} />
      </Card>
    </>
  );
}
