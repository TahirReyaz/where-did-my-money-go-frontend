"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { SelectInput, TextInput } from "@/components/ui/input";
import { applyBackendErrors } from "@/hooks/use-api";
import { getApiError } from "@/services/api-client";
import { groupService } from "@/services/group-service";
import { useUiStore } from "@/stores/ui-store";
import type { GroupMember } from "@/types/api";
import { settlementSchema } from "@/validators/schemas";

type Values = z.infer<typeof settlementSchema>;

export function SettlementForm({ groupId, members, onSaved }: { groupId: string; members: GroupMember[]; onSaved: () => void }) {
  const toast = useUiStore((state) => state.toast);
  const form = useForm<Values>({ resolver: zodResolver(settlementSchema), defaultValues: { groupId, toUserId: "", amount: "" } });

  async function onSubmit(values: Values) {
    try {
      await groupService.createSettlement(values);
      form.reset({ groupId, toUserId: "", amount: "" });
      toast({ title: "Settlement created", variant: "success" });
      onSaved();
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(form, apiError.validationErrors);
      toast({ title: "Could not create settlement", description: apiError.message, variant: "error" });
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-3">
      <SelectInput label="Paid to" error={form.formState.errors.toUserId?.message} {...form.register("toUserId")}>
        <option value="">Select member</option>
        {members.map((member) => <option key={member.userId} value={member.userId}>{member.name}</option>)}
      </SelectInput>
      <TextInput label="Amount" inputMode="decimal" error={form.formState.errors.amount?.message} {...form.register("amount")} />
      <div className="flex items-end"><Button type="submit" isLoading={form.formState.isSubmitting}>Create settlement</Button></div>
    </form>
  );
}
