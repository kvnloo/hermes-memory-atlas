import { useEffect, useState, useCallback } from "react";
// Just enough of TanStack's useQuery for the preview: one fetch per key, refetch, enabled.
export function useQuery({ queryKey, queryFn, enabled = true }) {
  const k = JSON.stringify(queryKey);
  const [s, set] = useState({ isLoading: enabled, data: undefined, error: null });
  const run = useCallback(() => { set((x) => ({ ...x, isLoading: true })); queryFn().then((data) => set({ isLoading: false, data, error: null }), (error) => set({ isLoading: false, data: undefined, error })); }, [k]);
  useEffect(() => { if (enabled) run(); }, [k, enabled]);
  return { ...s, refetch: run };
}
export class QueryClient {}
