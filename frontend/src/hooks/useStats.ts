import { useCallback, useState } from "react";

import { getStats } from "../services/statsService";
import { mapErrorToToast } from "../utils/errorHandling";
import { useToasts } from "./useToasts";

type BackendStats = {
  total_documents?: number;
  document_types?: Record<string, number>;
  sources?: Record<string, number>;
  last_updated?: string;
  db_size?: string;
  average_document_length?: number;
};

export function useStats() {
  const [stats, setStats] = useState<BackendStats | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToasts();

  const loadStats = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getStats();
      setStats((response.stats ?? {}) as BackendStats);
    } catch (error) {
      addToast(mapErrorToToast(error, "Stats"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    stats,
    isLoading,
    loadStats,
  };
}
