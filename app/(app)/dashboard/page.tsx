"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Plus } from "lucide-react";
import { CategoryPieChart, SpendingLineChart } from "@/charts/expense-charts";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, StatCard } from "@/components/ui/card";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/feedback";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { expenseService } from "@/services/expense-service";
import { groupService } from "@/services/group-service";
import { statsService } from "@/services/stats-service";
import { useGroupStore } from "@/stores/group-store";
import { useAsyncData } from "@/hooks/use-api";

export default function DashboardPage() {
  const groupIds = useGroupStore((state) => state.recentGroupIds);
  const overview = useAsyncData(() => statsService.overview(), []);
  const categories = useAsyncData(() => statsService.categoryDistribution(), []);
  const trend = useAsyncData(() => statsService.timeSeries({ grouping: "MONTHLY" }), []);
  const expenses = useAsyncData(() => expenseService.getExpenses(), []);
  const activities = useAsyncData(async () => {
    const latestGroupId = groupIds[0];
    return latestGroupId ? groupService.getActivities(latestGroupId) : [];
  }, [groupIds.join(",")]);

  const recentExpenses = useMemo(() => (expenses.data ?? []).slice(0, 5), [expenses.data]);

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your personal spending, trends, and the latest shared activity."
        actions={<Link href="/expenses/new"><Button><Plus className="h-4 w-4" />Add expense</Button></Link>}
      />
      {overview.loading ? <LoadingSkeleton rows={1} /> : overview.error ? <ErrorState title="Could not load overview" description={overview.error} onRetry={overview.reload} /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total expenses" value={formatCurrency(overview.data?.totalExpenses)} />
          <StatCard label="Average expense" value={formatCurrency(overview.data?.averageExpense)} />
          <StatCard label="Highest expense" value={formatCurrency(overview.data?.highestExpense)} />
          <StatCard label="Expense count" value={String(overview.data?.expenseCount ?? 0)} />
        </div>
      )}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Spending trend</h2>
          {trend.data?.length ? <SpendingLineChart data={trend.data} /> : <EmptyState title="No trend data yet" />}
        </Card>
        <Card>
          <h2 className="font-semibold">Category breakdown</h2>
          {categories.data?.length ? <CategoryPieChart data={categories.data} /> : <EmptyState title="No category data yet" />}
        </Card>
        <Card>
          <h2 className="font-semibold">Recent expenses</h2>
          <div className="mt-4 space-y-3">
            {recentExpenses.length ? recentExpenses.map((expense) => (
              <Link key={expense.id} href={`/expenses/${expense.id}`} className="flex items-center justify-between rounded-md border border-border p-3 hover:bg-muted/10">
                <div><p className="font-medium">{expense.description}</p><p className="text-xs text-muted">{expense.category?.name ?? "Uncategorized"} · {formatDateTime(expense.expenseDate)}</p></div>
                <span className="font-semibold">{formatCurrency(expense.amount)}</span>
              </Link>
            )) : <EmptyState title="No expenses yet" description="Add your first expense to see it here." />}
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold">Recent group activity</h2>
          <div className="mt-4 space-y-3">
            {activities.data?.length ? activities.data.slice(0, 5).map((activity) => (
              <div key={activity.id} className="rounded-md border border-border p-3">
                <p className="font-medium">{activity.type === "EXPENSE" ? activity.description : "Settlement"}</p>
                <p className="text-sm text-muted">{formatCurrency(activity.amount)} · {formatDateTime(activity.date)}</p>
              </div>
            )) : <EmptyState title="No group activity" description="Open or create a group to track shared activity." />}
          </div>
        </Card>
      </div>
    </>
  );
}
