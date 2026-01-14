import { useCallback, useState } from "react";

import { getHealth } from "../services/healthService";

type ServerHealth = {
  hybrid_chatbot_ready?: boolean;
  chatbot_type?: string;
};

export function useServerHealth() {
  const [health, setHealth] = useState<ServerHealth | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadHealth = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getHealth();
      setHealth(response);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    health,
    isLoading,
    loadHealth,
  };
}
