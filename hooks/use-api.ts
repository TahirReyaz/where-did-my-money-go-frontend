"use client";

import { useCallback, useEffect, useState } from "react";
import { getApiError } from "@/services/api-client";

export function useAsyncData<T>(loader: () => Promise<T>, deps: React.DependencyList = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await loader());
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, error, loading, reload: load, setData };
}

export function applyBackendErrors<T extends { setError: (name: any, error: { message: string }) => void }>(
  form: T,
  validationErrors?: Record<string, string>
) {
  if (!validationErrors) return;
  Object.entries(validationErrors).forEach(([field, message]) => {
    form.setError(field, { message });
  });
}
