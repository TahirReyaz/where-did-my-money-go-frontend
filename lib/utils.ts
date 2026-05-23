import { clsx, type ClassValue } from "clsx";
import Decimal from "decimal.js-light";
import { format } from "date-fns";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toMoney(value: string | number | null | undefined) {
  if (value === null || value === undefined || value === "") return "0.00";
  return new Decimal(value).toFixed(2);
}

export function formatCurrency(value: string | number | null | undefined) {
  const numeric = Number(toMoney(value));
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(numeric);
}

export function formatDateTime(value: string) {
  return format(new Date(value), "dd MMM yyyy, hh:mm a");
}

export function toIsoDateTime(value: string) {
  return new Date(value).toISOString().slice(0, 19);
}

export function canManageCategories(role?: string) {
  return role === "OWNER" || role === "MODERATOR";
}

export function isPositiveMoney(value: unknown) {
  try {
    return new Decimal(String(value)).gt(0);
  } catch {
    return false;
  }
}
