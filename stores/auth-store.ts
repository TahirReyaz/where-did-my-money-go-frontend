"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { clearAccessTokenCookie, setAccessTokenCookie } from "@/lib/cookies";
import { configureApiClient } from "@/services/api-client";
import type { AuthUser, CurrentUser } from "@/types/api";

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | CurrentUser | null;
  hydrated: boolean;
  setHydrated: () => void;
  setSession: (payload: { accessToken: string; refreshToken?: string; user?: AuthUser | CurrentUser | null }) => void;
  setUser: (user: AuthUser | CurrentUser | null) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),
      setSession: ({ accessToken, refreshToken, user }) => {
        setAccessTokenCookie(accessToken);
        set((state) => ({
          accessToken,
          refreshToken: refreshToken ?? state.refreshToken,
          user: user === undefined ? state.user : user
        }));
      },
      setUser: (user) => set({ user }),
      logout: () => {
        clearAccessTokenCookie();
        set({ accessToken: null, refreshToken: null, user: null });
      }
    }),
    {
      name: "wdmm-auth",
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
        if (state?.accessToken) setAccessTokenCookie(state.accessToken);
      }
    }
  )
);

configureApiClient({
  getTokens: () => ({
    accessToken: useAuthStore.getState().accessToken,
    refreshToken: useAuthStore.getState().refreshToken
  }),
  onAccessToken: (token) => useAuthStore.getState().setSession({ accessToken: token }),
  onLogout: () => useAuthStore.getState().logout()
});
