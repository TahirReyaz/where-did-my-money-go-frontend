"use client";

import { CategoryBarChart, CategoryPieChart, SpendingLineChart } from "@/charts/expense-charts";
import { PageHeader } from "@/components/layout/page-header";
import { Card, StatCard } from "@/components/ui/card";
import { ErrorState, LoadingSkeleton } from "@/components/ui/feedback";
import { SelectInput, TextInput } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { statsService } from "@/services/stats-service";
import { useFilterStore } from "@/stores/filter-store";
import { useAsyncData } from "@/hooks/use-api";

export default function AnalyticsPage() {
  const filters = useFilterStore();
  const query = {
    startDate: filters.startDate ? new Date(filters.startDate).toISOString() : undefined,
    endDate: filters.endDate ? new Date(filters.endDate).toISOString() : undefined
  };
  const overview = useAsyncData(() => statsService.overview(query), [filters.startDate, filters.endDate]);
  const series = useAsyncData(() => statsService.timeSeries({ ...query, grouping: filters.grouping }), [filters.startDate, filters.endDate, filters.grouping]);
  const distribution = useAsyncData(() => statsService.categoryDistribution(), []);
  const topCategories = useAsyncData(() => statsService.topCategories(), []);

  return (
    <>
      <PageHeader title="Analytics" description="User-scoped spending stats from the documented analytics endpoints." />
      <Card className="mb-5">
        <div className="grid gap-3 md:grid-cols-3">
          <TextInput label="Start date" type="datetime-local" value={filters.startDate ?? ""} onChange={(e) => filters.setFilters({ startDate: e.target.value })} />
          <TextInput label="End date" type="datetime-local" value={filters.endDate ?? ""} onChange={(e) => filters.setFilters({ endDate: e.target.value })} />
          <SelectInput label="Grouping" value={filters.grouping} onChange={(e) => filters.setFilters({ grouping: e.target.value as typeof filters.grouping })}>
            <option value="DAILY">Daily</option>
            <option value="WEEKLY">Weekly</option>
            <option value="MONTHLY">Monthly</option>
          </SelectInput>
        </div>
      </Card>
      {overview.loading ? <LoadingSkeleton rows={1} /> : overview.error ? <ErrorState title="Could not load stats" description={overview.error} onRetry={overview.reload} /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total" value={formatCurrency(overview.data?.totalExpenses)} />
          <StatCard label="Average" value={formatCurrency(overview.data?.averageExpense)} />
          <StatCard label="Highest" value={formatCurrency(overview.data?.highestExpense)} />
          <StatCard label="Count" value={String(overview.data?.expenseCount ?? 0)} />
        </div>
      )}
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card><h2 className="font-semibold">Spending trend</h2>{series.data ? <SpendingLineChart data={series.data} /> : <LoadingSkeleton rows={2} />}</Card>
        <Card><h2 className="font-semibold">Category distribution</h2>{distribution.data ? <CategoryPieChart data={distribution.data} /> : <LoadingSkeleton rows={2} />}</Card>
        <Card className="xl:col-span-2"><h2 className="font-semibold">Top categories</h2>{topCategories.data ? <CategoryBarChart data={topCategories.data} /> : <LoadingSkeleton rows={2} />}</Card>
      </div>
    </>
  );
}
