import React from "react";
import { StyleSheet, View } from "react-native";

import { AppHeader } from "../components/layout/AppHeader";
import { ChatHistory } from "../components/chat/ChatHistory";
import { ChatInput } from "../components/chat/ChatInput";
import { SourcesList } from "../components/chat/SourcesList";
import { useChat } from "../hooks/useChat";

export function ChatScreen() {
  const { messages, isSending, sendMessage, latestSources } = useChat();

  return (
    <View style={styles.container}>
      <AppHeader title="RagBot" subtitle="Chat" />
      <View style={styles.content}>
        <ChatHistory messages={messages} />
      </View>
      <View style={styles.sources}>
        <SourcesList sources={latestSources} />
      </View>
      <ChatInput onSend={sendMessage} isSending={isSending} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  sources: {
    paddingHorizontal: 16,
  },
});
