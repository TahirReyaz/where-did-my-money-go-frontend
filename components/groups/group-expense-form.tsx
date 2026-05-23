"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Decimal from "decimal.js-light";
import { useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { SelectInput, TextInput } from "@/components/ui/input";
import { applyBackendErrors } from "@/hooks/use-api";
import { getApiError } from "@/services/api-client";
import { groupService } from "@/services/group-service";
import { useUiStore } from "@/stores/ui-store";
import type { GroupMember } from "@/types/api";
import { groupExpenseSchema } from "@/validators/schemas";

type Values = z.infer<typeof groupExpenseSchema>;
type SplitMode = "equal" | "custom" | "percentage";

export function GroupExpenseForm({ groupId, members, onSaved }: { groupId: string; members: GroupMember[]; onSaved: () => void }) {
  const toast = useUiStore((state) => state.toast);
  const [mode, setMode] = useState<SplitMode>("equal");
  const form = useForm<Values>({
    resolver: zodResolver(groupExpenseSchema),
    defaultValues: {
      groupId,
      description: "",
      totalAmount: "",
      participants: members.map((member) => ({ userId: member.userId, shareAmount: "" }))
    }
  });
  const { fields } = useFieldArray({ control: form.control, name: "participants" });
  const total = form.watch("totalAmount");
  const participants = form.watch("participants");

  const shareTotal = useMemo(() => participants.reduce((sum, p) => sum.plus(p.shareAmount || 0), new Decimal(0)).toFixed(2), [participants]);

  function applyEqualSplit() {
    if (!total || !members.length) return;
    const share = new Decimal(total).div(members.length).toFixed(2);
    members.forEach((_, index) => form.setValue(`participants.${index}.shareAmount`, share, { shouldValidate: true }));
  }

  function applyPercentageSplit() {
    if (!total) return;
    participants.forEach((participant, index) => {
      const percentage = new Decimal(participant.shareAmount || 0);
      form.setValue(`participants.${index}.shareAmount`, new Decimal(total).mul(percentage).div(100).toFixed(2), { shouldValidate: true });
    });
    setMode("custom");
  }

  async function onSubmit(values: Values) {
    try {
      await groupService.createGroupExpense(values);
      form.reset({ groupId, description: "", totalAmount: "", participants: members.map((member) => ({ userId: member.userId, shareAmount: "" })) });
      toast({ title: "Group expense added", variant: "success" });
      onSaved();
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(form, apiError.validationErrors);
      toast({ title: "Could not add group expense", description: apiError.message, variant: "error" });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Description" error={form.formState.errors.description?.message} {...form.register("description")} />
        <TextInput label="Total amount" inputMode="decimal" error={form.formState.errors.totalAmount?.message} {...form.register("totalAmount")} />
      </div>
      <SelectInput label="Split mode" value={mode} onChange={(e) => setMode(e.target.value as SplitMode)}>
        <option value="equal">Equal split</option>
        <option value="custom">Custom split</option>
        <option value="percentage">Percentage split</option>
      </SelectInput>
      <div className="flex flex-wrap gap-2">
        {mode === "equal" ? <Button type="button" variant="secondary" onClick={applyEqualSplit}>Apply equal split</Button> : null}
        {mode === "percentage" ? <Button type="button" variant="secondary" onClick={applyPercentageSplit}>Convert percentages</Button> : null}
      </div>
      <div className="space-y-3">
        {fields.map((field, index) => {
          const member = members.find((item) => item.userId === field.userId);
          return (
            <div key={field.id} className="grid gap-3 rounded-md border border-border p-3 sm:grid-cols-[1fr_180px]">
              <div><p className="font-medium">{member?.name ?? field.userId}</p><p className="text-xs text-muted">{field.userId}</p></div>
              <TextInput label={mode === "percentage" ? "Percent" : "Share amount"} error={form.formState.errors.participants?.[index]?.shareAmount?.message} {...form.register(`participants.${index}.shareAmount`)} />
            </div>
          );
        })}
      </div>
      {form.formState.errors.participants?.message ? <p className="text-sm text-danger">{form.formState.errors.participants.message}</p> : null}
      <p className="text-sm text-muted">Current share total: {shareTotal}</p>
      <Button type="submit" isLoading={form.formState.isSubmitting}>Add group expense</Button>
    </form>
  );
}
