import { apiClient } from "@/services/api-client";
import type {
  CreateExpenseRequest,
  CreateRecurringPaymentRequest,
  Expense,
  ExpenseCategory,
  ExpenseQuery,
  UpdateExpenseRequest
} from "@/types/api";

function normalizeExpense(expense: Expense): Expense {
  if (expense.category || !expense.categoryName) return expense;
  return {
    ...expense,
    category: {
      id: "",
      name: expense.categoryName
    }
  };
}

export const expenseService = {
  getExpenses: (params?: ExpenseQuery) =>
    apiClient.get<Expense[]>("/expenses", { params }).then((r) => r.data.map(normalizeExpense)),
  createExpense: (body: CreateExpenseRequest) =>
    apiClient.post<Expense>("/expenses", body).then((r) => normalizeExpense(r.data)),
  updateExpense: (expenseId: string, body: UpdateExpenseRequest) =>
    apiClient.put<Expense>(`/expenses/${expenseId}`, body).then((r) => normalizeExpense(r.data)),
  deleteExpense: (expenseId: string) => apiClient.delete<void>(`/expenses/${expenseId}`).then((r) => r.data),
  getCategories: () => apiClient.get<ExpenseCategory[]>("/categories").then((r) => r.data),
  createCategory: (body: { name: string }) =>
    apiClient.post<ExpenseCategory>("/categories", body).then((r) => r.data),
  updateCategory: (id: string, body: { name: string }) =>
    apiClient.put<ExpenseCategory>(`/categories/${id}`, body).then((r) => r.data),
  deleteCategory: (id: string) => apiClient.delete<void>(`/categories/${id}`).then((r) => r.data),
  createRecurringPayment: (body: CreateRecurringPaymentRequest) =>
    apiClient.post<void>("/recurring-payments", body).then((r) => r.data)
};
