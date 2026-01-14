import React, { useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { AppHeader } from "../components/layout/AppHeader";
import { DocumentFilters } from "../components/documents/DocumentFilters";
import { DocumentList } from "../components/documents/DocumentList";
import { UploadPicker } from "../components/documents/UploadPicker";
import { useDocuments } from "../hooks/useDocuments";

export function DocumentsScreen() {
  const { documents, filters, setFilters, loadDocuments } = useDocuments();

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  return (
    <View style={styles.container}>
      <AppHeader title="RagBot" subtitle="Documents" />
      <DocumentFilters
        source={filters.source}
        documentType={filters.documentType}
        fileName={filters.fileName}
        onChange={(next) => setFilters({ ...filters, ...next })}
      />
      <UploadPicker onPickFile={() => {}} onOpenTextUpload={() => {}} />
      <DocumentList documents={documents} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
