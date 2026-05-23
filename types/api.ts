export type UserRole = "USER" | "MODERATOR" | "OWNER";
export type Frequency = "DAILY" | "WEEKLY" | "MONTHLY" | "YEARLY";
export type TimeGrouping = "DAILY" | "WEEKLY" | "MONTHLY";
export type ActivityType = "EXPENSE" | "SETTLEMENT";

export type ApiValidationErrors = Record<string, string>;

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  validationErrors?: ApiValidationErrors;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface CurrentUser extends AuthUser {
  verified: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface RefreshResponse {
  accessToken: string;
}

export interface CategoryRef {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  amount: string | number;
  description: string;
  expenseDate: string;
  categoryName?: string | null;
  category?: CategoryRef | null;
}

export interface ExpenseCategory {
  id: string;
  name: string;
}

export interface GroupMember {
  userId: string;
  name: string;
  joinedAt: string;
}

export interface GroupDetails {
  id: string;
  name: string;
  createdBy: string;
  members: GroupMember[];
  totalExpenses: number;
}

export interface GroupBalance {
  userId: string;
  owes: string | number;
  owed: string | number;
  netBalance: string | number;
}

export interface GroupDebt {
  fromUserId: string;
  toUserId: string;
  amount: string | number;
}

export interface GroupBalancesResponse {
  balances: GroupBalance[];
  debts: GroupDebt[];
}

export interface GroupExpenseParticipant {
  userId: string;
  shareAmount: string | number;
}

export interface GroupActivity {
  type: ActivityType;
  id: string;
  groupId: string;
  amount: string | number;
  description: string | null;
  fromUserId: string;
  toUserId: string | null;
  date: string;
}

export interface OverviewStats {
  totalExpenses: string | number;
  averageExpense: string | number;
  highestExpense: string | number;
  expenseCount: number;
}

export interface CategoryDistribution {
  categoryName: string;
  totalAmount: string | number;
  percentage: string | number;
}

export interface TimeSeriesPoint {
  date: string;
  totalAmount: string | number;
}

export interface DateRangeQuery {
  startDate?: string;
  endDate?: string;
}

export interface ExpenseQuery extends DateRangeQuery {
  categoryId?: string;
  tripId?: string;
}

export interface CreateExpenseRequest {
  amount: string | number;
  description: string;
  expenseDate: string;
  categoryId?: string;
  tripId?: string;
}

export interface UpdateExpenseRequest {
  amount: string | number;
  description: string;
  expenseDate: string;
  categoryId?: string;
}

export interface CreateRecurringPaymentRequest {
  name: string;
  amount: string | number;
  frequency: Frequency;
  nextRunDate: string;
  categoryId: string;
}

export interface CreateGroupRequest {
  name: string;
}

export interface CreateGroupExpenseRequest {
  groupId: string;
  description: string;
  totalAmount: string | number;
  participants: GroupExpenseParticipant[];
}

export interface CreateSettlementRequest {
  groupId: string;
  toUserId: string;
  amount: string | number;
}
