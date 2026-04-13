"use client";

import { useEffect, useState } from "react";

import { fetchCase } from "@/lib/api";
import type { AssessmentCase } from "@/types";

export function useCasePolling(caseId?: string) {
  const [data, setData] = useState<AssessmentCase | null>(null);
  const [loading, setLoading] = useState(Boolean(caseId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!caseId) {
      return;
    }

    const currentCaseId = caseId;
    let active = true;
    let interval: NodeJS.Timeout | undefined;

    async function load() {
      try {
        setLoading(true);
        const payload = await fetchCase(currentCaseId);
        if (!active) {
          return;
        }
        setData(payload);
        setError(null);
        if (payload.status === "completed" && interval) {
          clearInterval(interval);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to fetch case.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    interval = setInterval(load, 2500);
    return () => {
      active = false;
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [caseId]);

  return { data, loading, error };
}
