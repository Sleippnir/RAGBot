import React from "react";
import { StyleSheet, Text, View } from "react-native";

export type ToastItem = {
  id: string;
  message: string;
  variant?: "error" | "success" | "info";
};

type ToastStackProps = {
  toasts: ToastItem[];
};

export function ToastStack({ toasts }: ToastStackProps) {
  return (
    <View style={styles.container} pointerEvents="box-none">
      {toasts.map((toast) => (
        <View
          key={toast.id}
          style={[
            styles.toast,
            toast.variant === "success" && styles.success,
            toast.variant === "error" && styles.error,
          ]}
        >
          <Text style={styles.text}>{toast.message}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 48,
    left: 16,
    right: 16,
    gap: 8,
  },
  toast: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#2a313c",
  },
  success: {
    backgroundColor: "#1f6f4a",
  },
  error: {
    backgroundColor: "#8b1d1d",
  },
  text: {
    color: "#ffffff",
  },
});
