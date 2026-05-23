"use client";

import { useEffect } from "react";
import { useUiStore } from "@/stores/ui-store";
import { ToastViewport } from "@/components/ui/toast";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const theme = useUiStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <>
      {children}
      <ToastViewport />
    </>
  );
}
