
import React from "react";

import {
  View,
  Text,
  Pressable,
  TextInput,
  StyleSheet,
} from "react-native";

import Slider from "@react-native-community/slider";

import ColorWheel from "../components/ColorWheel";
import Swatches from "../components/Swatches";

import { WHITES, SCENES } from "../utils/constants";

export default function LightScreen({
  tab,
  setTab,
  selectedColor,
  chooseColor,
  hexInput,
  setHexInput,
  applyCustomColor,
  brightness,
  changeBrightness,
  isOn,
  loading,
  sendCommand,
  setScreen,
  setScrollEnabled,
}) {
  return (
    <>
      {/* LIGHT CONTROL HEADER */}

      <View style={styles.lightHeader}>
        <Pressable
          style={styles.backButton}
          onPress={() => setScreen("home")}
        >
          <Text style={styles.backText}>←</Text>
        </Pressable>

        <Text style={styles.lightTitle}>
          AquaSmart
        </Text>

        <View style={{ width: 42 }} />
      </View>

      {/* LIGHT CONTROL PANEL */}

      <View style={styles.panel}>
        {/* TABS */}

        <View style={styles.tabs}>
          {["Colors", "White", "Scene"].map(name => (
            <Pressable
              key={name}
              style={[
                styles.tab,
                tab === name && styles.activeTab
              ]}
              onPress={() => setTab(name)}
            >
              <Text
                style={[
                  styles.tabText,
                  tab === name && styles.activeTabText
                ]}
              >
                {name}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* RGB COLOR WHEEL */}

        {tab === "Colors" && (
          <>
            <ColorWheel
              color={selectedColor}
              onChange={chooseColor}
              onDrag={dragging =>
                setScrollEnabled(!dragging)
              }
            />

            {/* HEX INPUT */}

            <View style={styles.hexRow}>
              <TextInput
                style={styles.hexInput}
                value={hexInput}
                onChangeText={setHexInput}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={7}
                placeholder="#FFFFFF"
                placeholderTextColor="#777"
              />

              <Pressable
                style={styles.hexButton}
                onPress={applyCustomColor}
              >
                <Text style={styles.hexButtonText}>
                  Set
                </Text>
              </Pressable>
            </View>
          </>
        )}

        {/* WHITE PRESETS */}

        {tab === "White" && (
          <Swatches
            items={WHITES}
            selected={selectedColor}
            onSelect={chooseColor}
          />
        )}

        {/* SCENE PRESETS */}

        {tab === "Scene" && (
          <Swatches
            items={SCENES}
            selected={selectedColor}
            onSelect={chooseColor}
          />
        )}

        {/* BRIGHTNESS SLIDER */}

        <View style={styles.sliderRow}>
          <Text style={styles.sun}>☀</Text>

          <Slider
            style={{
              flex: 1,
              height: 40
            }}
            minimumValue={5}
            maximumValue={100}
            step={1}
            value={brightness}
            onValueChange={changeBrightness}
            minimumTrackTintColor="#FFFFFF"
            maximumTrackTintColor="#3A3A3A"
            thumbTintColor="#FFFFFF"
          />

          <Text style={styles.percent}>
            {Math.round(brightness)}%
          </Text>
        </View>

        {/* POWER BUTTON */}

        <View
          style={{
            alignItems: "center",
            marginTop: 20
          }}
        >
          <Pressable
            style={[
              styles.powerButton,
              !isOn && styles.powerButtonOff,
              loading && styles.disabled
            ]}
            disabled={loading}
            onPress={() =>
              sendCommand(isOn ? "OFF" : "ON")
            }
          >
            <Text
              style={[
                styles.powerIcon,
                !isOn && { color: "#FFFFFF" }
              ]}
            >
              ⏻
            </Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  lightHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#1C1C1C",
    alignItems: "center",
    justifyContent: "center"
  },

  backText: {
    color: "#FFF",
    fontSize: 22
  },

  lightTitle: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "700"
  },

  panel: {
    backgroundColor: "#1C1C1C",
    borderRadius: 30,
    padding: 16
  },

  tabs: {
    flexDirection: "row",
    gap: 8
  },

  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: "center",
    backgroundColor: "#242424"
  },

  activeTab: {
    backgroundColor: "#383838"
  },

  tabText: {
    color: "#777",
    fontSize: 13
  },

  activeTabText: {
    color: "#FFF",
    fontWeight: "600"
  },

  hexRow: {
    flexDirection: "row",
    gap: 8
  },

  hexInput: {
    flex: 1,
    backgroundColor: "#272727",
    borderRadius: 14,
    padding: 13,
    color: "#FFF"
  },

  hexButton: {
    backgroundColor: "#383838",
    borderRadius: 14,
    justifyContent: "center",
    paddingHorizontal: 22
  },

  hexButtonText: {
    color: "#FFF",
    fontWeight: "600"
  },

  sliderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 18
  },

  sun: {
    color: "#A0A0A0",
    fontSize: 20
  },

  percent: {
    color: "#777",
    fontSize: 12,
    width: 38,
    textAlign: "right"
  },

  powerButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center"
  },

  powerButtonOff: {
    backgroundColor: "#383838"
  },

  powerIcon: {
    color: "#000000",
    fontSize: 28
  },

  disabled: {
    opacity: 0.5
  }
});
