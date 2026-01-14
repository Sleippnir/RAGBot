import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

type DocumentFiltersProps = {
  source?: string;
  documentType?: string;
  fileName?: string;
  onChange: (next: { source?: string; documentType?: string; fileName?: string }) => void;
};

export function DocumentFilters({
  source,
  documentType,
  fileName,
  onChange,
}: DocumentFiltersProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Filters</Text>
      <TextInput
        value={source}
        onChangeText={(value) => onChange({ source: value })}
        placeholder="Source"
        placeholderTextColor="#9da7b1"
        style={styles.input}
        accessibilityLabel="Filter by source"
        accessibilityHint="Filters documents by source"
      />
      <TextInput
        value={documentType}
        onChangeText={(value) => onChange({ documentType: value })}
        placeholder="Document type"
        placeholderTextColor="#9da7b1"
        style={styles.input}
        accessibilityLabel="Filter by document type"
        accessibilityHint="Filters documents by type"
      />
      <TextInput
        value={fileName}
        onChangeText={(value) => onChange({ fileName: value })}
        placeholder="File name"
        placeholderTextColor="#9da7b1"
        style={styles.input}
        accessibilityLabel="Filter by file name"
        accessibilityHint="Filters documents by file name"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  label: {
    fontSize: 12,
    opacity: 0.7,
  },
  input: {
    borderRadius: 8,
    backgroundColor: "#11151b",
    color: "#e6edf3",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
});
