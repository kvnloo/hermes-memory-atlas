import { useEffect, useState, useCallback } from "react";
// Just enough of TanStack's useQuery for the preview: one fetch per key, refetch, enabled, refetchInterval.
// globalThis.__refetchMs overrides the interval so the browser test can watch the live pulse quickly.
export function useQuery({ queryKey, queryFn, enabled = true, refetchInterval = 0 }) {
  const k = JSON.stringify(queryKey);
  const [s, set] = useState({ isLoading: enabled, data: undefined, error: null });
  const run = useCallback(() => { set((x) => ({ ...x, isLoading: true })); queryFn().then((data) => set({ isLoading: false, data, error: null }), (error) => set({ isLoading: false, data: undefined, error })); }, [k]);
  useEffect(() => { if (enabled) run(); }, [k, enabled]);
  useEffect(() => { const ms = globalThis.__refetchMs ?? refetchInterval; if (!enabled || !ms) return; const i = setInterval(run, ms); return () => clearInterval(i); }, [k, enabled, refetchInterval]);
  return { ...s, refetch: run };
}
export class QueryClient {}
