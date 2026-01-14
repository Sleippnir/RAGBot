import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { ChatMessageMetadata } from "../../screens/types";

type MessageMetadataBadgesProps = {
  metadata: ChatMessageMetadata;
};

export function MessageMetadataBadges({ metadata }: MessageMetadataBadgesProps) {
  const items = [
    metadata.searchStrategy ? `Strategy: ${metadata.searchStrategy}` : null,
    metadata.sourcesUsed ? `Sources: ${metadata.sourcesUsed}` : null,
    metadata.responseTimeMs ? `${metadata.responseTimeMs} ms` : null,
    metadata.chatbotType ? metadata.chatbotType : null,
  ].filter(Boolean);

  if (items.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {items.map((item) => (
        <View key={item} style={styles.badge}>
          <Text style={styles.text}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "#2b3340",
  },
  text: {
    fontSize: 11,
  },
});
