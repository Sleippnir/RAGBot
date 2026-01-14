import React from "react";
import { StyleSheet, View } from "react-native";

import { ChatScreen } from "../screens/ChatScreen";
import { DocumentsScreen } from "../screens/DocumentsScreen";

export function AppNavigator() {
  return (
    <View style={styles.container}>
      <ChatScreen />
      <DocumentsScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
