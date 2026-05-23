import { apiClient } from "@/services/api-client";
import type {
  CreateGroupExpenseRequest,
  CreateGroupRequest,
  CreateSettlementRequest,
  GroupActivity,
  GroupBalancesResponse,
  GroupDetails,
  GroupMember
} from "@/types/api";

export const groupService = {
  createGroup: (body: CreateGroupRequest) => apiClient.post<GroupDetails>("/groups", body).then((r) => r.data),
  joinGroup: (groupId: string) => apiClient.post<void>(`/groups/${groupId}/join`).then((r) => r.data),
  leaveGroup: (groupId: string) => apiClient.post<void>(`/groups/${groupId}/leave`).then((r) => r.data),
  deleteGroup: (groupId: string) => apiClient.delete<void>(`/groups/${groupId}`).then((r) => r.data),
  getGroup: (groupId: string) => apiClient.get<GroupDetails>(`/groups/${groupId}`).then((r) => r.data),
  getMembers: (groupId: string) => apiClient.get<GroupMember[]>(`/groups/${groupId}/members`).then((r) => r.data),
  getBalances: (groupId: string) =>
    apiClient.get<GroupBalancesResponse>(`/groups/${groupId}/balances`).then((r) => r.data),
  getActivities: (groupId: string) =>
    apiClient.get<GroupActivity[]>(`/groups/${groupId}/activities`).then((r) => r.data),
  createGroupExpense: (body: CreateGroupExpenseRequest) =>
    apiClient.post<void>("/group-expenses", body).then((r) => r.data),
  updateGroupExpense: (body: CreateGroupExpenseRequest) =>
    apiClient.put<void>("/group-expenses", body).then((r) => r.data),
  deleteGroupExpense: (id: string) => apiClient.delete<void>(`/group-expenses/${id}`).then((r) => r.data),
  createSettlement: (body: CreateSettlementRequest) =>
    apiClient.post<void>("/settlements", body).then((r) => r.data),
  deleteSettlement: (id: string) => apiClient.delete<void>(`/settlements/${id}`).then((r) => r.data)
};
