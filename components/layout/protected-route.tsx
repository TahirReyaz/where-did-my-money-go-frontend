"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoadingSkeleton } from "@/components/ui/feedback";
import { useAuthStore } from "@/stores/auth-store";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hydrated = useAuthStore((state) => state.hydrated);
  const token = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (hydrated && !token) router.replace("/login");
  }, [hydrated, router, token]);

  if (!hydrated || !token) {
    return <div className="p-6"><LoadingSkeleton rows={4} /></div>;
  }

  return children;
}
