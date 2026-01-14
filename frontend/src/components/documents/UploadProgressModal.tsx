import React from "react";
import { StyleSheet, Text, View } from "react-native";

type UploadProgressModalProps = {
  progress: number;
};

export function UploadProgressModal({ progress }: UploadProgressModalProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Uploading...</Text>
      <View style={styles.bar}>
        <View style={[styles.fill, { width: `${progress}%` }]} />
      </View>
      <Text style={styles.label}>{progress}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#1f2430",
    borderRadius: 12,
  },
  title: {
    fontSize: 14,
    marginBottom: 8,
  },
  bar: {
    height: 8,
    borderRadius: 8,
    backgroundColor: "#2a313c",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: "#2f81f7",
  },
  label: {
    marginTop: 6,
    fontSize: 12,
    opacity: 0.7,
  },
});
