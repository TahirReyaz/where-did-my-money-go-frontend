import { apiClient } from "@/services/api-client";
import type { CategoryDistribution, DateRangeQuery, OverviewStats, TimeGrouping, TimeSeriesPoint } from "@/types/api";

type StatsOverviewResponse = {
  totalSpending?: string | number;
  averageDailySpending?: string | number;
  highestExpense?: string | number;
  totalTransactions?: number;
  totalExpenses?: string | number;
  averageExpense?: string | number;
  expenseCount?: number;
};

function toDateParam(value?: string) {
  return value ? value.slice(0, 10) : undefined;
}

function statsParams(params?: DateRangeQuery) {
  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 1);

  return {
    start: toDateParam(params?.startDate) ?? startOfYear.toISOString().slice(0, 10),
    end: toDateParam(params?.endDate) ?? today.toISOString().slice(0, 10)
  };
}

function normalizeOverview(data: StatsOverviewResponse): OverviewStats {
  return {
    totalExpenses: data.totalExpenses ?? data.totalSpending ?? 0,
    averageExpense: data.averageExpense ?? data.averageDailySpending ?? 0,
    highestExpense: data.highestExpense ?? 0,
    expenseCount: data.expenseCount ?? data.totalTransactions ?? 0
  };
}

export const statsService = {
  overview: (params?: DateRangeQuery) =>
    apiClient
      .get<StatsOverviewResponse>("/stats/overview", { params: statsParams(params) })
      .then((r) => normalizeOverview(r.data)),
  categoryDistribution: (params?: DateRangeQuery) =>
    apiClient.get<CategoryDistribution[]>("/stats/category-distribution", { params: statsParams(params) }).then((r) => r.data),
  timeSeries: (params: DateRangeQuery & { grouping: TimeGrouping }) =>
    apiClient.get<TimeSeriesPoint[]>("/stats/time-series", { params: { ...statsParams(params), grouping: params.grouping } }).then((r) => r.data),
  topCategories: (params?: DateRangeQuery) =>
    apiClient.get<CategoryDistribution[]>("/stats/top-categories", { params: statsParams(params) }).then((r) => r.data)
};
