import React from "react";
import { StyleSheet, Text, View } from "react-native";

type HybridModeIndicatorProps = {
  enabled: boolean;
  chatbotType?: string;
};

export function HybridModeIndicator({
  enabled,
  chatbotType,
}: HybridModeIndicatorProps) {
  return (
    <View
      style={styles.container}
      accessibilityLabel="Hybrid mode status"
      accessibilityHint="Indicates whether hybrid mode is enabled"
    >
      <Text style={styles.label}>Hybrid Mode</Text>
      <View style={[styles.badge, enabled ? styles.on : styles.off]}>
        <Text style={styles.badgeText}>{enabled ? "Enabled" : "Disabled"}</Text>
      </View>
      {chatbotType ? <Text style={styles.type}>{chatbotType}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  label: {
    fontSize: 12,
    opacity: 0.7,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  on: {
    backgroundColor: "#1f6f4a",
  },
  off: {
    backgroundColor: "#2a313c",
  },
  badgeText: {
    fontSize: 11,
    color: "#ffffff",
  },
  type: {
    fontSize: 12,
    opacity: 0.8,
  },
});
