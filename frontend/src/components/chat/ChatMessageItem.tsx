import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { ChatMessage } from "../../screens/types";
import { MessageMetadataBadges } from "./MessageMetadataBadges";

type ChatMessageItemProps = {
  message: ChatMessage;
};

export function ChatMessageItem({ message }: ChatMessageItemProps) {
  const isUser = message.role === "user";
  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.botContainer,
      ]}
      accessibilityRole="text"
      accessibilityLabel={`${isUser ? "User" : "Assistant"} message`}
      accessibilityHint="Message content"
    >
      <Text style={styles.text}>{message.content}</Text>
      {message.metadata ? (
        <MessageMetadataBadges metadata={message.metadata} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 12,
  },
  userContainer: {
    alignSelf: "flex-end",
    backgroundColor: "#2f3742",
  },
  botContainer: {
    alignSelf: "flex-start",
    backgroundColor: "#1f2430",
  },
  text: {
    fontSize: 15,
  },
});
