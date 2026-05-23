"use client";

import Decimal from "decimal.js-light";
import { Copy, LogOut, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { GroupExpenseForm } from "@/components/groups/group-expense-form";
import { SettlementForm } from "@/components/groups/settlement-form";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, StatCard } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState, ErrorState, LoadingSkeleton } from "@/components/ui/feedback";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { getApiError } from "@/services/api-client";
import { groupService } from "@/services/group-service";
import { useAuthStore } from "@/stores/auth-store";
import { useGroupStore } from "@/stores/group-store";
import { useUiStore } from "@/stores/ui-store";
import { useAsyncData } from "@/hooks/use-api";

export default function GroupDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const toast = useUiStore((state) => state.toast);
  const rememberGroup = useGroupStore((state) => state.rememberGroup);
  const forgetGroup = useGroupStore((state) => state.forgetGroup);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const group = useAsyncData(async () => {
    const details = await groupService.getGroup(params.id);
    rememberGroup(details.id);
    return details;
  }, [params.id]);
  const members = useAsyncData(() => groupService.getMembers(params.id), [params.id]);
  const balances = useAsyncData(() => groupService.getBalances(params.id), [params.id]);
  const activities = useAsyncData(() => groupService.getActivities(params.id), [params.id]);
  const canDelete = Boolean(user?.id && group.data?.createdBy === user.id);

  async function reloadGroupData() {
    await Promise.all([group.reload(), members.reload(), balances.reload(), activities.reload()]);
  }

  async function deleteGroup() {
    setBusy(true);
    try {
      await groupService.deleteGroup(params.id);
      forgetGroup(params.id);
      toast({ title: "Group deleted", variant: "success" });
      router.replace("/groups");
    } catch (error) {
      toast({ title: "Could not delete group", description: getApiError(error).message, variant: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function leaveGroup() {
    setBusy(true);
    try {
      await groupService.leaveGroup(params.id);
      forgetGroup(params.id);
      toast({ title: "Left group", variant: "success" });
      router.replace("/groups");
    } catch (error) {
      toast({ title: "Could not leave group", description: getApiError(error).message, variant: "error" });
    } finally {
      setBusy(false);
    }
  }

  function copyGroupId() {
    void navigator.clipboard.writeText(params.id);
    toast({ title: "Group ID copied", variant: "success" });
  }

  function memberName(id: string | null) {
    if (!id) return "Unknown";
    return members.data?.find((member) => member.userId === id)?.name ?? id;
  }

  return (
    <>
      <PageHeader
        title={group.data?.name ?? "Group details"}
        description="Balances use positive as receivable and negative as owed."
        actions={<><Button variant="secondary" onClick={copyGroupId}><Copy className="h-4 w-4" />Copy ID</Button><Button variant="secondary" onClick={() => setLeaveOpen(true)}><LogOut className="h-4 w-4" />Leave</Button>{canDelete ? <Button variant="danger" onClick={() => setDeleteOpen(true)}><Trash2 className="h-4 w-4" />Delete</Button> : null}</>}
      />
      {group.loading ? <LoadingSkeleton rows={2} /> : group.error ? <ErrorState title="Could not load group" description={group.error} onRetry={group.reload} /> : group.data ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Members" value={String(group.data.members.length)} />
            <StatCard label="Total expenses" value={String(group.data.totalExpenses)} />
            <StatCard label="Your role" value={canDelete ? "Creator" : "Member"} />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <h2 className="font-semibold">Members</h2>
              <div className="mt-4 space-y-3">
                {(members.data ?? group.data.members).map((member) => (
                  <div key={member.userId} className="flex items-center gap-3 rounded-md border border-border p-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{member.name.slice(0, 1).toUpperCase()}</div>
                    <div><p className="font-medium">{member.name}</p><p className="text-xs text-muted">Joined {formatDateTime(member.joinedAt)}</p></div>
                  </div>
                ))}
              </div>
            </Card>
            <Card>
              <h2 className="font-semibold">Balances</h2>
              <div className="mt-4 space-y-3">
                {balances.data?.balances.length ? balances.data.balances.map((balance) => {
                  const net = new Decimal(balance.netBalance);
                  return (
                    <div key={balance.userId} className="rounded-md border border-border p-3">
                      <p className="font-medium">{memberName(balance.userId)}</p>
                      <p className={net.gte(0) ? "text-sm text-primary" : "text-sm text-danger"}>
                        {net.gte(0) ? `${memberName(balance.userId)} should receive ${formatCurrency(net.toFixed(2))}` : `${memberName(balance.userId)} owes ${formatCurrency(net.abs().toFixed(2))}`}
                      </p>
                    </div>
                  );
                }) : <EmptyState title="No balances yet" />}
              </div>
              <h3 className="mt-5 font-medium">Debts</h3>
              <div className="mt-3 space-y-2">
                {balances.data?.debts.length ? balances.data.debts.map((debt) => (
                  <p key={`${debt.fromUserId}-${debt.toUserId}-${debt.amount}`} className="rounded-md bg-muted/10 p-3 text-sm">
                    {memberName(debt.fromUserId)} owes {memberName(debt.toUserId)} {formatCurrency(debt.amount)}
                  </p>
                )) : <p className="text-sm text-muted">No unsettled debts.</p>}
              </div>
            </Card>
          </div>
          <Card>
            <h2 className="font-semibold">Add group expense</h2>
            <div className="mt-4"><GroupExpenseForm groupId={params.id} members={members.data ?? group.data.members} onSaved={reloadGroupData} /></div>
          </Card>
          <Card>
            <h2 className="font-semibold">Create settlement</h2>
            <div className="mt-4"><SettlementForm groupId={params.id} members={members.data ?? group.data.members} onSaved={reloadGroupData} /></div>
          </Card>
          <Card>
            <h2 className="font-semibold">Activity timeline</h2>
            <div className="mt-4 space-y-3">
              {activities.data?.length ? activities.data.map((activity) => (
                <div key={`${activity.type}-${activity.id}`} className="flex gap-3 rounded-md border border-border p-3">
                  <div className="mt-1 h-2.5 w-2.5 rounded-full bg-accent" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{activity.type === "EXPENSE" ? activity.description : `${memberName(activity.fromUserId)} paid ${memberName(activity.toUserId)}`}</p>
                    <p className="text-sm text-muted">{formatCurrency(activity.amount)} · {formatDateTime(activity.date)}</p>
                  </div>
                </div>
              )) : <EmptyState title="No activity yet" />}
            </div>
          </Card>
        </div>
      ) : null}
      <ConfirmDialog open={deleteOpen} title="Delete group?" description="Only the group creator can delete a group." onCancel={() => setDeleteOpen(false)} onConfirm={deleteGroup} isLoading={busy} />
      <ConfirmDialog open={leaveOpen} title="Leave group?" description="The backend may block leaving when pending debts or unsettled balances exist." confirmLabel="Leave" onCancel={() => setLeaveOpen(false)} onConfirm={leaveGroup} isLoading={busy} />
    </>
  );
}
