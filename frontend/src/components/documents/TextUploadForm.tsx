import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type TextUploadFormProps = {
  onSubmit: (payload: {
    title: string;
    text: string;
    source: string;
    document_type: string;
  }) => void;
};

export function TextUploadForm({ onSubmit }: TextUploadFormProps) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [source, setSource] = useState("");
  const [documentType, setDocumentType] = useState("");

  return (
    <View style={styles.container}>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Title"
        placeholderTextColor="#9da7b1"
        style={styles.input}
        accessibilityLabel="Document title"
        accessibilityHint="Enter a title for the document"
      />
      <TextInput
        value={source}
        onChangeText={setSource}
        placeholder="Source"
        placeholderTextColor="#9da7b1"
        style={styles.input}
        accessibilityLabel="Document source"
        accessibilityHint="Enter the document source"
      />
      <TextInput
        value={documentType}
        onChangeText={setDocumentType}
        placeholder="Document type"
        placeholderTextColor="#9da7b1"
        style={styles.input}
        accessibilityLabel="Document type"
        accessibilityHint="Enter the document type"
      />
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Paste text"
        placeholderTextColor="#9da7b1"
        style={[styles.input, styles.textArea]}
        multiline
        accessibilityLabel="Document text"
        accessibilityHint="Paste the document text"
      />
      <Pressable
        onPress={() =>
          onSubmit({
            title,
            text,
            source,
            document_type: documentType,
          })
        }
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel="Submit text document"
        accessibilityHint="Uploads the text document"
      >
        <Text style={styles.buttonText}>Submit</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  input: {
    borderRadius: 8,
    backgroundColor: "#11151b",
    color: "#e6edf3",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: "top",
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
    textAlign: "center",
  },
});
