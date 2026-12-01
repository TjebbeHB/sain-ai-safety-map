import { dataUrl } from "../lib/publicEdition";
import { useState, useEffect } from "react";
import type { StatisticsSummaryData } from "../types/ecosystem";

export function useStatisticsSummary(url: string = dataUrl("statistics_summary.json")) {
  const [data, setData] = useState<StatisticsSummaryData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const fetchUrl = url.includes("?") ? url : `${url}?v=20261126-2`;
    fetch(fetchUrl)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load summary statistics: HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((json: StatisticsSummaryData) => {
        if (isMounted) {
          setData(json);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err instanceof Error ? err.message : String(err));
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [url]);

  return { data, isLoading, error };
}
