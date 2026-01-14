import React from "react";
import { StyleSheet, View, ViewProps } from "react-native";

type SectionCardProps = ViewProps & {
  children: React.ReactNode;
};

export function SectionCard({ children, style, ...rest }: SectionCardProps) {
  return (
    <View style={[styles.card, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#11151b",
    borderColor: "#22262d",
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
  },
});
