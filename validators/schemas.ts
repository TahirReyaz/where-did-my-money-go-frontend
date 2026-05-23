import { z } from "zod";
import { isPositiveMoney } from "@/lib/utils";

const requiredUuid = z.string().uuid("Required UUID field is invalid");
const optionalUuid = z.string().uuid("UUID field is invalid").optional().or(z.literal(""));
const money = z.string().trim().refine(isPositiveMoney, "Amount must be greater than 0");
const isoInput = z.string().min(1, "Date is required");

export const loginSchema = z.object({
  email: z.string().email("Email must be valid"),
  password: z.string().min(1, "Password is required")
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name cannot be blank"),
  email: z.string().email("Email must be valid"),
  password: z.string().min(8, "Password must meet minimum length")
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(1, "Verification token is required")
});

export const resendVerificationSchema = z.object({
  email: z.string().email("Email must be valid")
});

export const profileSchema = z.object({
  name: z.string().trim().min(1, "Name cannot be blank")
});

export const expenseSchema = z.object({
  amount: money,
  description: z.string().trim().min(1, "Description cannot be blank"),
  expenseDate: isoInput,
  categoryId: optionalUuid,
  tripId: optionalUuid
});

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name cannot be blank")
});

export const recurringPaymentSchema = z.object({
  name: z.string().trim().min(1, "Name cannot be blank"),
  amount: money,
  frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]),
  nextRunDate: isoInput,
  categoryId: requiredUuid
});

export const groupSchema = z.object({
  name: z.string().trim().min(1, "Group name cannot be blank")
});

export const openGroupSchema = z.object({
  groupId: requiredUuid
});

export const groupExpenseSchema = z.object({
  groupId: requiredUuid,
  description: z.string().trim().min(1, "Description cannot be blank"),
  totalAmount: money,
  participants: z
    .array(
      z.object({
        userId: requiredUuid,
        shareAmount: money
      })
    )
    .min(1, "At least one participant is required")
}).superRefine((value, ctx) => {
  const total = Number(value.totalAmount);
  const shares = value.participants.reduce((sum, p) => sum + Number(p.shareAmount), 0);
  if (Math.abs(total - shares) > 0.009) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["participants"],
      message: "Total group shares must equal total amount"
    });
  }
});

export const settlementSchema = z.object({
  groupId: requiredUuid,
  toUserId: requiredUuid,
  amount: money
});
