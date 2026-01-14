import React, { useState } from "react";
import { StyleSheet, TextInput, Pressable, Text, View } from "react-native";

type ChatInputProps = {
  onSend: (message: string, forceWebSearch: boolean) => void;
  isSending?: boolean;
};

export function ChatInput({ onSend, isSending }: ChatInputProps) {
  const [value, setValue] = useState("");
  const [forceWebSearch, setForceWebSearch] = useState(false);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || isSending) {
      return;
    }
    onSend(trimmed, forceWebSearch);
    setValue("");
  };

  return (
    <View style={styles.container}>
      <TextInput
        value={value}
        onChangeText={setValue}
        placeholder="Ask a question..."
        placeholderTextColor="#9da7b1"
        style={styles.input}
        editable={!isSending}
        onSubmitEditing={handleSend}
        returnKeyType="send"
        accessibilityLabel="Chat message input"
      />
      <Pressable
        onPress={() => setForceWebSearch((current) => !current)}
        style={styles.toggle}
        accessibilityRole="button"
        accessibilityLabel="Toggle web search"
        accessibilityHint="Enables or disables web search"
      >
        <Text style={styles.toggleText}>
          {forceWebSearch ? "Web On" : "Web Off"}
        </Text>
      </Pressable>
      <Pressable
        onPress={handleSend}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel="Send message"
        accessibilityHint="Sends the current message"
      >
        <Text style={styles.buttonText}>{isSending ? "..." : "Send"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
  },
  input: {
    flex: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#11151b",
    color: "#e6edf3",
  },
  toggle: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#2a313c",
  },
  toggleText: {
    fontSize: 12,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#2f81f7",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
  },
});
