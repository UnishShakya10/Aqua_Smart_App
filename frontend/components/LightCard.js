
import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";

export default function LightCard({ onPress }) {
  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
    >
      <Text style={styles.cardIcon}>☀</Text>

      <Text style={styles.cardTitle}>
        Lights
      </Text>

      <Text style={styles.cardSub}>
        Tap to control →
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    minHeight: 82,
    backgroundColor: "#1C1C1C",
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: "#292929"
  },

  cardIcon: {
    color: "#FFF",
    fontSize: 22,
    marginBottom: 8
  },

  cardTitle: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600"
  },

  cardSub: {
    color: "#858585",
    fontSize: 10,
    marginTop: 4
  }
});
