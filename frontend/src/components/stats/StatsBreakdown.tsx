import React from "react";
import { StyleSheet, Text, View } from "react-native";

type StatsBreakdownProps = {
  title: string;
  data?: Record<string, number>;
};

export function StatsBreakdown({ title, data }: StatsBreakdownProps) {
  const entries = data ? Object.entries(data) : [];

  return (
    <View
      style={styles.container}
      accessibilityLabel={`${title} breakdown`}
      accessibilityHint="Category breakdown list"
    >
      <Text style={styles.title}>{title}</Text>
      {entries.length === 0 ? (
        <Text style={styles.empty}>No data.</Text>
      ) : (
        entries.map(([key, value]) => (
          <View key={key} style={styles.row}>
            <Text style={styles.label}>{key}</Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#1f2430",
    marginTop: 12,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    opacity: 0.8,
  },
  value: {
    fontSize: 12,
    fontWeight: "600",
  },
  empty: {
    fontSize: 12,
    opacity: 0.6,
  },
});
