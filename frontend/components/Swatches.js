
import React from "react";

import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

export default function Swatches({ items, selected, onSelect }) {
  return (
    <View style={styles.swatches}>
      {items.map(item => (
        <Pressable
          key={item.name}
          style={styles.swatchItem}
          onPress={() => onSelect(item.hex)}
        >
          <View
            style={[
              styles.swatch,
              { backgroundColor: item.hex },
              selected === item.hex && styles.selectedSwatch
            ]}
          />

          <Text style={styles.swatchName}>
            {item.name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  swatches: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 24,
    marginVertical: 35
  },

  swatchItem: {
    width: "25%",
    alignItems: "center",
    gap: 8
  },

  swatch: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    borderColor: "transparent"
  },

  selectedSwatch: {
    borderColor: "#888"
  },

  swatchName: {
    color: "#A0A0A0",
    fontSize: 11
  }
});
