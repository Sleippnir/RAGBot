import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type QuickActionsProps = {
  onOpenDocuments?: () => void;
  onOpenStats?: () => void;
};

export function QuickActions({
  onOpenDocuments = () => {},
  onOpenStats = () => {},
}: QuickActionsProps) {
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onOpenDocuments}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel="Open documents"
      >
        <Text style={styles.text}>Documents</Text>
      </Pressable>
      <Pressable
        onPress={onOpenStats}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel="Open stats"
      >
        <Text style={styles.text}>Stats</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#2a313c",
  },
  text: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 12,
  },
});
