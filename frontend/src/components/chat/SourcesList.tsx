import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

type SourcesListProps = {
  sources: string[];
};

export function SourcesList({ sources }: SourcesListProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (sources.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setIsOpen((current) => !current)}>
        <Text style={styles.toggle}>
          {isOpen ? "Hide Sources" : "Show Sources"} ({sources.length})
        </Text>
      </Pressable>
      {isOpen ? (
        <View style={styles.list}>
          {sources.map((source) => (
            <Text key={source} style={styles.item}>
              {source}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
  },
  toggle: {
    fontSize: 12,
    color: "#9da7b1",
  },
  list: {
    marginTop: 8,
    gap: 6,
  },
  item: {
    fontSize: 12,
    opacity: 0.9,
  },
});
