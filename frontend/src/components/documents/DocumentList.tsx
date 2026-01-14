import React from "react";
import { FlatList, StyleSheet, View } from "react-native";

import { DocumentItem } from "../../screens/DocumentTypes";
import { DocumentListItem } from "./DocumentListItem";

type DocumentListProps = {
  documents: DocumentItem[];
};

export function DocumentList({ documents }: DocumentListProps) {
  return (
    <View style={styles.container}>
      <FlatList
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <DocumentListItem document={item} />}
        contentContainerStyle={styles.content}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 10,
  },
});
