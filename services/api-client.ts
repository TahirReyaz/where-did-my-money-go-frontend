import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { API_BASE_URL } from "@/lib/constants";
import type { ApiErrorResponse, RefreshResponse } from "@/types/api";

type TokenGetter = () => {
  accessToken: string | null;
  refreshToken: string | null;
};
type TokenHandlers = {
  getTokens: TokenGetter;
  onAccessToken: (token: string) => void;
  onLogout: () => void;
};

let handlers: TokenHandlers | null = null;
let refreshPromise: Promise<string> | null = null;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export function configureApiClient(nextHandlers: TokenHandlers) {
  handlers = nextHandlers;
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = handlers?.getTokens().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const original = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;
    const refreshToken = handlers?.getTokens().refreshToken;

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      refreshToken
    ) {
      original._retry = true;
      try {
        refreshPromise ??= axios
          .post<RefreshResponse>(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          })
          .then((response) => response.data.accessToken)
          .finally(() => {
            refreshPromise = null;
          });
        const accessToken = await refreshPromise;
        handlers?.onAccessToken(accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(original);
      } catch {
        handlers?.onLogout();
      }
    }

    return Promise.reject(error);
  },
);

export function getApiError(error: unknown): ApiErrorResponse {
  console.error("API Error:", error);
  if (axios.isAxiosError<ApiErrorResponse>(error) && error.response?.data) {
    return error.response.data;
  }

  return {
    timestamp: new Date().toISOString(),
    status: 500,
    error: "Unexpected Error",
    message: "Something went wrong. Please try again.",
    path: "",
  };
}
