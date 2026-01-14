import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type UploadPickerProps = {
  onPickFile: () => void;
  onOpenTextUpload: () => void;
};

export function UploadPicker({ onPickFile, onOpenTextUpload }: UploadPickerProps) {
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onPickFile}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel="Upload file"
        accessibilityHint="Choose a file to upload"
      >
        <Text style={styles.buttonText}>Upload File</Text>
      </Pressable>
      <Pressable
        onPress={onOpenTextUpload}
        style={styles.secondaryButton}
        accessibilityRole="button"
        accessibilityLabel="Upload text"
        accessibilityHint="Open text upload form"
      >
        <Text style={styles.buttonText}>Upload Text</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#2f81f7",
  },
  secondaryButton: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#2a313c",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});
