"use client";

import { BarChart, LineChart, PieChart } from "@mui/x-charts";
import type { CategoryDistribution, TimeSeriesPoint } from "@/types/api";

export function CategoryPieChart({ data }: { data: CategoryDistribution[] }) {
  return (
    <PieChart
      height={280}
      series={[{ data: data.map((item, id) => ({ id, value: Number(item.totalAmount), label: item.categoryName })) }]}
      slotProps={{ legend: { direction: "row", position: { vertical: "bottom", horizontal: "middle" } } }}
    />
  );
}

export function SpendingLineChart({ data }: { data: TimeSeriesPoint[] }) {
  return (
    <LineChart
      height={300}
      xAxis={[{ scaleType: "point", data: data.map((item) => item.date) }]}
      series={[{ data: data.map((item) => Number(item.totalAmount)), label: "Spend" }]}
    />
  );
}

export function CategoryBarChart({ data }: { data: CategoryDistribution[] }) {
  return (
    <BarChart
      height={300}
      xAxis={[{ scaleType: "band", data: data.map((item) => item.categoryName) }]}
      series={[{ data: data.map((item) => Number(item.totalAmount)), label: "Amount" }]}
    />
  );
}
