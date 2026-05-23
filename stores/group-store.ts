"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type GroupStore = {
  recentGroupIds: string[];
  rememberGroup: (id: string) => void;
  forgetGroup: (id: string) => void;
};

export const useGroupStore = create<GroupStore>()(
  persist(
    (set) => ({
      recentGroupIds: [],
      rememberGroup: (id) =>
        set((state) => ({
          recentGroupIds: [id, ...state.recentGroupIds.filter((item) => item !== id)].slice(0, 10)
        })),
      forgetGroup: (id) => set((state) => ({ recentGroupIds: state.recentGroupIds.filter((item) => item !== id) }))
    }),
    { name: "wdmm-groups" }
  )
);
