import { apiClient } from "@/services/api-client";
import type { AuthResponse, CurrentUser, RefreshResponse } from "@/types/api";

export const authService = {
  register: (body: { name: string; email: string; password: string }) =>
    apiClient.post<AuthResponse>("/auth/register", body).then((r) => {
      console.log(r);
      return r.data;
    }),
  login: (body: { email: string; password: string }) =>
    apiClient.post<AuthResponse>("/auth/login", body).then((r) => r.data),
  refresh: (refreshToken: string) =>
    apiClient
      .post<RefreshResponse>("/auth/refresh", { refreshToken })
      .then((r) => r.data),
  verifyEmail: (token: string) =>
    apiClient.post<void>("/auth/verify-email", { token }).then((r) => r.data),
  resendVerification: (email: string) =>
    apiClient
      .post<void>("/auth/resend-verification", { email })
      .then((r) => r.data),
  me: () => apiClient.get<CurrentUser>("/users/me").then((r) => r.data),
  updateMe: (body: { name: string }) =>
    apiClient.put<CurrentUser>("/users/me", body).then((r) => r.data),
  getUserById: (id: string) =>
    apiClient.get<CurrentUser>(`/users/${id}`).then((r) => r.data),
};
