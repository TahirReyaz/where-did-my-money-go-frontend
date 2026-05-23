"use client";

import { create } from "zustand";
import type { TimeGrouping } from "@/types/api";

type FilterState = {
  startDate?: string;
  endDate?: string;
  categoryId?: string;
  tripId?: string;
  groupId?: string;
  grouping: TimeGrouping;
  setFilters: (filters: Partial<Omit<FilterState, "setFilters" | "reset">>) => void;
  reset: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  grouping: "MONTHLY",
  setFilters: (filters) => set(filters),
  reset: () =>
    set({
      startDate: undefined,
      endDate: undefined,
      categoryId: undefined,
      tripId: undefined,
      groupId: undefined,
      grouping: "MONTHLY"
    })
}));
