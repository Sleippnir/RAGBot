import React from "react";
import { StyleSheet, Text, View } from "react-native";

type AppSidebarProps = {
  title?: string;
};

export function AppSidebar({ title = "Quick Actions" }: AppSidebarProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.item}>Documents</Text>
      <Text style={styles.item}>Stats</Text>
      <Text style={styles.item}>Uploads</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRightColor: "#22262d",
    borderRightWidth: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  item: {
    fontSize: 13,
    marginBottom: 8,
    opacity: 0.8,
  },
});
