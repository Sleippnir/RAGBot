import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { AppHeader } from "../components/layout/AppHeader";
import { SectionCard } from "../components/layout/SectionCard";
import { getDocument } from "../services/documentsService";

type DocumentViewerScreenProps = {
  documentId: string;
};

export function DocumentViewerScreen({ documentId }: DocumentViewerScreenProps) {
  const [document, setDocument] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const response = await getDocument(documentId);
        setDocument(response);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [documentId]);

  return (
    <View style={styles.container}>
      <AppHeader title="RagBot" subtitle="Document Viewer" />
      <ScrollView contentContainerStyle={styles.content}>
        <SectionCard>
          <Text style={styles.label}>Title</Text>
          <Text style={styles.value}>{String(document?.title ?? "—")}</Text>
        </SectionCard>
        <SectionCard style={styles.spacing}>
          <Text style={styles.label}>Source</Text>
          <Text style={styles.value}>{String(document?.source ?? "—")}</Text>
        </SectionCard>
        <SectionCard style={styles.spacing}>
          <Text style={styles.label}>Type</Text>
          <Text style={styles.value}>
            {String(document?.document_type ?? "—")}
          </Text>
        </SectionCard>
        <SectionCard style={styles.spacing}>
          <Text style={styles.label}>Content</Text>
          <Text style={styles.value}>
            {isLoading ? "Loading..." : String(document?.text ?? "—")}
          </Text>
        </SectionCard>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  spacing: {
    marginTop: 12,
  },
  label: {
    fontSize: 12,
    opacity: 0.7,
  },
  value: {
    marginTop: 6,
    fontSize: 14,
  },
});
