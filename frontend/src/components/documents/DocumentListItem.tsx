import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { DocumentItem } from "../../screens/DocumentTypes";

type DocumentListItemProps = {
  document: DocumentItem;
};

export function DocumentListItem({ document }: DocumentListItemProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{document.title ?? "Untitled"}</Text>
      <Text style={styles.meta}>
        {document.document_type ?? "Unknown"} • {document.source ?? "Unknown"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#1f2430",
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
  },
  meta: {
    marginTop: 4,
    fontSize: 12,
    opacity: 0.7,
  },
});
