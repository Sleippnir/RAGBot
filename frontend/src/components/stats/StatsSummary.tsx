import React from "react";
import { StyleSheet, Text, View } from "react-native";

type StatsSummaryProps = {
  totalDocuments?: number;
  totalQuestions?: number;
  averageResponseMs?: number;
};

export function StatsSummary({
  totalDocuments,
  totalQuestions,
  averageResponseMs,
}: StatsSummaryProps) {
  return (
    <View
      style={styles.container}
      accessibilityLabel="Summary statistics"
      accessibilityHint="Overview of key metrics"
    >
      <View style={styles.card}>
        <Text style={styles.label}>Documents</Text>
        <Text style={styles.value}>{totalDocuments ?? "—"}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Questions</Text>
        <Text style={styles.value}>{totalQuestions ?? "—"}</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.label}>Avg Response</Text>
        <Text style={styles.value}>
          {averageResponseMs ? `${averageResponseMs} ms` : "—"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  card: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#1f2430",
    minWidth: 120,
  },
  label: {
    fontSize: 11,
    opacity: 0.7,
  },
  value: {
    marginTop: 6,
    fontSize: 16,
    fontWeight: "600",
  },
});
