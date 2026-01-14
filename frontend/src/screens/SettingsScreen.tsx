import React, { useState } from "react";
import { StyleSheet, Switch, Text, TextInput, View } from "react-native";

import { AppHeader } from "../components/layout/AppHeader";
import { SectionCard } from "../components/layout/SectionCard";
import { QuickActions } from "../components/ui/QuickActions";
import { API_BASE_URL } from "../constants";

export function SettingsScreen() {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [serverUrl, setServerUrl] = useState(API_BASE_URL);

  return (
    <View style={styles.container}>
      <AppHeader title="RagBot" subtitle="Settings" />
      <View style={styles.content}>
        <SectionCard>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Dark Mode</Text>
            <Switch
              value={isDarkMode}
              onValueChange={setIsDarkMode}
              thumbColor={isDarkMode ? "#2f81f7" : "#88929c"}
            />
          </View>
        </SectionCard>

        <SectionCard style={styles.sectionSpacing}>
          <Text style={styles.sectionTitle}>Server</Text>
          <Text style={styles.label}>Base URL</Text>
          <TextInput
            value={serverUrl}
            onChangeText={setServerUrl}
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <Text style={styles.hint}>
            Update to point at a different backend server.
          </Text>
        </SectionCard>
        <SectionCard style={styles.sectionSpacing}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <QuickActions />
        </SectionCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontSize: 12,
    opacity: 0.8,
  },
  input: {
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: "#11151b",
    color: "#e6edf3",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  hint: {
    marginTop: 6,
    fontSize: 11,
    opacity: 0.6,
  },
  sectionSpacing: {
    marginTop: 12,
  },
});
