
import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function DeviceCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.cardIcon}>◈</Text>

      <Text style={styles.cardTitle}>
        Device
      </Text>

      <Text style={styles.cardSub}>
        ESP32-C3 Mini
      </Text>
    </View>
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
