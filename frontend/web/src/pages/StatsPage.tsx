import { useEffect, useState } from "react";

import { getStats } from "../services/statsService";
import { getHealth } from "../services/healthService";

type StatsPageProps = {
  onStatus: (value: string) => void;
};

type BackendStats = {
  total_documents?: number;
  document_types?: Record<string, number>;
  sources?: Record<string, number>;
  last_updated?: string;
  db_size?: string;
  average_document_length?: number;
};

export function StatsPage({ onStatus }: StatsPageProps) {
  const [stats, setStats] = useState<BackendStats | null>(null);
  const [health, setHealth] = useState<{ hybrid?: boolean; type?: string }>({});

  useEffect(() => {
    const load = async () => {
      onStatus("Loading stats...");
      try {
        const response = await getStats();
        setStats((response.stats ?? {}) as BackendStats);
        onStatus("Stats loaded.");
      } catch (error) {
        onStatus("Failed to load stats.");
      }
    };
    const loadHealth = async () => {
      try {
        const response = await getHealth();
        setHealth({
          hybrid: response.hybrid_chatbot_ready,
          type: response.chatbot_type,
        });
      } catch (error) {
        setHealth({});
      }
    };
    load();
    loadHealth();
  }, [onStatus]);

  return (
    <div>
      <div className="card">
        <h2>Health</h2>
        <div className="badge">
          Hybrid: {health.hybrid ? "Enabled" : "Disabled"}
        </div>
        {health.type ? <p className="status">Type: {health.type}</p> : null}
      </div>

      <div className="card">
        <h2>Backend Stats</h2>
        {!stats ? (
          <p className="status">No stats available.</p>
        ) : (
          <div>
            <p>Total Documents: {stats.total_documents ?? "N/A"}</p>
            <p>DB Size: {stats.db_size ?? "N/A"}</p>
            <p>
              Avg Doc Length: {stats.average_document_length ?? "N/A"}
            </p>
            <p>Last Updated: {stats.last_updated ?? "N/A"}</p>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Document Types</h3>
        {stats?.document_types ? (
          <ul>
            {Object.entries(stats.document_types).map(([key, value]) => (
              <li key={key}>
                {key}: {value}
              </li>
            ))}
          </ul>
        ) : (
          <p className="status">No document type breakdown.</p>
        )}
      </div>

      <div className="card">
        <h3>Sources</h3>
        {stats?.sources ? (
          <ul>
            {Object.entries(stats.sources).map(([key, value]) => (
              <li key={key}>
                {key}: {value}
              </li>
            ))}
          </ul>
        ) : (
          <p className="status">No source breakdown.</p>
        )}
      </div>
    </div>
  );
}
