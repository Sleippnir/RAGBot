import React from "react";
import { StyleSheet, View } from "react-native";

type ModalHostProps = {
  children: React.ReactNode;
};

export function ModalHost({ children }: ModalHostProps) {
  return <View style={styles.container}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: "box-none",
  },
});
