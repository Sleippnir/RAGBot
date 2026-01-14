import React, { useEffect } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AppHeader } from "../components/layout/AppHeader";
import { SectionCard } from "../components/layout/SectionCard";
import { StatsSummary } from "../components/stats/StatsSummary";
import { StatsBreakdown } from "../components/stats/StatsBreakdown";
import { HybridModeIndicator } from "../components/stats/HybridModeIndicator";
import { useStats } from "../hooks/useStats";
import { useServerHealth } from "../hooks/useServerHealth";

export function StatsScreen() {
  const { stats, loadStats, isLoading } = useStats();
  const { health, loadHealth } = useServerHealth();

  useEffect(() => {
    loadStats();
    loadHealth();
  }, [loadStats, loadHealth]);

  return (
    <View style={styles.container}>
      <AppHeader title="RagBot" subtitle="Stats" />
      <ScrollView contentContainerStyle={styles.content}>
        <SectionCard>
          <Text style={styles.sectionTitle}>Health</Text>
          <HybridModeIndicator
            enabled={Boolean(health?.hybrid_chatbot_ready)}
            chatbotType={health?.chatbot_type}
          />
        </SectionCard>

        <SectionCard>
          <Text style={styles.sectionTitle}>Summary</Text>
          <StatsSummary
            totalDocuments={stats?.total_documents}
            totalQuestions={undefined}
            averageResponseMs={undefined}
          />
          <Text style={styles.meta}>
            {isLoading
              ? "Loading stats..."
              : `Last updated: ${stats?.last_updated ?? "—"}`}
          </Text>
        </SectionCard>

        <StatsBreakdown title="Document Types" data={stats?.document_types} />
        <StatsBreakdown title="Sources" data={stats?.sources} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  meta: {
    marginTop: 8,
    fontSize: 12,
    opacity: 0.7,
  },
});
