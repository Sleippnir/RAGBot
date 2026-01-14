import React from "react";
import { FlatList, StyleSheet, View } from "react-native";

import { ChatMessageItem } from "./ChatMessageItem";
import { ChatMessage } from "../../screens/types";

type ChatHistoryProps = {
  messages: ChatMessage[];
};

export function ChatHistory({ messages }: ChatHistoryProps) {
  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ChatMessageItem message={item} />}
        contentContainerStyle={styles.content}
        accessibilityLabel="Chat message history"
        accessibilityHint="List of conversation messages"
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
    gap: 12,
  },
});
