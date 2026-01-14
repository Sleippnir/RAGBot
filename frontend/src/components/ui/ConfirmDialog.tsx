import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type ConfirmDialogProps = {
  title: string;
  message?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  title,
  message,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <View style={styles.actions}>
        <Pressable
          onPress={onCancel}
          style={styles.secondary}
          accessibilityRole="button"
          accessibilityLabel="Cancel action"
          accessibilityHint="Dismisses the dialog"
        >
          <Text style={styles.buttonText}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={onConfirm}
          style={styles.primary}
          accessibilityRole="button"
          accessibilityLabel="Confirm action"
          accessibilityHint="Confirms the action"
        >
          <Text style={styles.buttonText}>Confirm</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1f2430",
    padding: 16,
    borderRadius: 12,
    borderColor: "#2a313c",
    borderWidth: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
  },
  message: {
    marginTop: 8,
    fontSize: 12,
    opacity: 0.8,
  },
  actions: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  primary: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#2f81f7",
  },
  secondary: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#2a313c",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});
