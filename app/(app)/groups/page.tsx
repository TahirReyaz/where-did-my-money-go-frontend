"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { DoorOpen, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { TextInput } from "@/components/ui/input";
import { applyBackendErrors } from "@/hooks/use-api";
import { getApiError } from "@/services/api-client";
import { groupService } from "@/services/group-service";
import { useGroupStore } from "@/stores/group-store";
import { useUiStore } from "@/stores/ui-store";
import { groupSchema, openGroupSchema } from "@/validators/schemas";

export default function GroupsPage() {
  const router = useRouter();
  const toast = useUiStore((state) => state.toast);
  const recentGroupIds = useGroupStore((state) => state.recentGroupIds);
  const rememberGroup = useGroupStore((state) => state.rememberGroup);
  const createForm = useForm<z.infer<typeof groupSchema>>({ resolver: zodResolver(groupSchema), defaultValues: { name: "" } });
  const openForm = useForm<z.infer<typeof openGroupSchema>>({ resolver: zodResolver(openGroupSchema), defaultValues: { groupId: "" } });

  async function create(values: z.infer<typeof groupSchema>) {
    try {
      const group = await groupService.createGroup(values);
      rememberGroup(group.id);
      toast({ title: "Group created", variant: "success" });
      router.push(`/groups/${group.id}`);
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(createForm, apiError.validationErrors);
      toast({ title: "Could not create group", description: apiError.message, variant: "error" });
    }
  }

  async function join(values: z.infer<typeof openGroupSchema>) {
    try {
      await groupService.joinGroup(values.groupId);
      rememberGroup(values.groupId);
      toast({ title: "Joined group", variant: "success" });
      router.push(`/groups/${values.groupId}`);
    } catch (error) {
      const apiError = getApiError(error);
      applyBackendErrors(openForm, apiError.validationErrors);
      toast({ title: "Could not join group", description: apiError.message, variant: "error" });
    }
  }

  function open(values: z.infer<typeof openGroupSchema>) {
    rememberGroup(values.groupId);
    router.push(`/groups/${values.groupId}`);
  }

  return (
    <>
      <PageHeader title="Groups" description="Create, join, or open groups by ID. The backend docs do not define a group listing endpoint." />
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Create group</h2>
          <form onSubmit={createForm.handleSubmit(create)} className="mt-4 space-y-4">
            <TextInput label="Group name" error={createForm.formState.errors.name?.message} {...createForm.register("name")} />
            <Button type="submit" isLoading={createForm.formState.isSubmitting}><Plus className="h-4 w-4" />Create</Button>
          </form>
        </Card>
        <Card>
          <h2 className="font-semibold">Join or open group</h2>
          <form onSubmit={openForm.handleSubmit(join)} className="mt-4 space-y-4">
            <TextInput label="Group ID" error={openForm.formState.errors.groupId?.message} {...openForm.register("groupId")} />
            <div className="flex gap-2">
              <Button type="submit"><DoorOpen className="h-4 w-4" />Join</Button>
              <Button type="button" variant="secondary" onClick={openForm.handleSubmit(open)}>Open</Button>
            </div>
          </form>
        </Card>
      </div>
      <Card className="mt-5">
        <h2 className="font-semibold">Recent group IDs</h2>
        <div className="mt-4 space-y-2">
          {recentGroupIds.length ? recentGroupIds.map((id) => (
            <Link key={id} href={`/groups/${id}`} className="block rounded-md border border-border p-3 text-sm hover:bg-muted/10">{id}</Link>
          )) : <EmptyState title="No recent groups" description="Create, join, or open a group to keep it here on this device." />}
        </div>
      </Card>
    </>
  );
}
