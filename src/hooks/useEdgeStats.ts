import { useEffect, useState } from "react";
import type { EdgeStats } from "../types";

export function useEdgeStats(baseUrl: string) {
  const [stats, setStats] = useState<EdgeStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let controller: AbortController | null = null;

    const load = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const res = await fetch(`${baseUrl}/stats`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as EdgeStats;
        if (!cancelled) {
          setStats(data);
          setError(null);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed");
        }
      }
    };

    void load();
    const id = window.setInterval(() => {
      void load();
    }, 2000);

    return () => {
      cancelled = true;
      window.clearInterval(id);
      controller?.abort();
    };
  }, [baseUrl]);

  return { stats, error };
}
