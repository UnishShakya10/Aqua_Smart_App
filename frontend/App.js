
import React, { useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  Platform
} from "react-native";

import Svg, {
  Path,
  Circle,
  Defs,
  RadialGradient,
  Stop
} from "react-native-svg";

import Slider from "@react-native-community/slider";

// ==========================================
// BACKEND CONNECTION
// ==========================================

const API_URL = "http://192.168.1.75:3000";

// ==========================================
// COLOR PRESETS
// ==========================================

const WHITES = [
  { name: "Warm", hex: "#FFB56B" },
  { name: "Soft", hex: "#FFE0BD" },
  { name: "Neutral", hex: "#FFFFFF" },
  { name: "Cool", hex: "#DDEBFF" }
];

const SCENES = [
  { name: "Cyan", hex: "#00D9C5" },
  { name: "Blue", hex: "#168BFF" },
  { name: "Purple", hex: "#8957FF" },
  { name: "Red", hex: "#FF435A" },
  { name: "Orange", hex: "#FF9D35" },
  { name: "Green", hex: "#35D07F" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Pink", hex: "#FF65B5" }
];

// ==========================================
// COLOR CONVERSION FUNCTIONS
// ==========================================

function hexToRGB(hex) {
  if (typeof hex !== "string") return null;

  const clean = hex.replace("#", "");

  if (!/^[0-9A-Fa-f]{6}$/.test(clean)) {
    return null;
  }

  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16)
  };
}

function rgbToHex(color) {
  const toHex = value =>
    Math.round(Math.max(0, Math.min(255, value)))
      .toString(16)
      .padStart(2, "0");

  return (
    "#" +
    toHex(color.r) +
    toHex(color.g) +
    toHex(color.b)
  ).toUpperCase();
}

function hsToHex(hue, sat) {
  const f = n => {
    const k = (n + hue / 60) % 6;

    return 255 * (
      1 - sat * Math.max(0, Math.min(k, 4 - k, 1))
    );
  };

  return rgbToHex({
    r: f(5),
    g: f(3),
    b: f(1)
  });
}

function hexToHS(hex) {
  const rgb = hexToRGB(hex);

  if (!rgb) return { h: 0, s: 1 };

  const { r, g, b } = rgb;

  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);

  let h = 0;

  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }

  return {
    h: (h * 60 + 360) % 360,
    s: max === 0 ? 0 : d / max
  };
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning,";
  if (hour < 17) return "Good afternoon,";

  return "Good evening,";
}

// ==========================================
// MAIN APPLICATION
// ==========================================

export default function App() {

  const [screen, setScreen] = useState("home");
  const [tab, setTab] = useState("Colors");

  const [scrollEnabled, setScrollEnabled] = useState(true);

  const [brightness, setBrightness] = useState(100);

  // Device status

  const [deviceStatus, setDeviceStatus] = useState("CONNECTING");
  const [desiredState, setDesiredState] = useState("OFF");

  // Color selection

  const [selectedColor, setSelectedColor] = useState("#00D9C5");
  const [hexInput, setHexInput] = useState("#00D9C5");

  // Request status

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Live update references

  const lastSent = useRef(0);
  const timer = useRef(null);
  const pendingColor = useRef(null);

  // ========================================
  // FETCH DEVICE STATUS
  // ========================================

  const fetchStatus = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/light/status`
      );

      if (!response.ok) {
        throw new Error("Server unavailable");
      }

      const data = await response.json();

      setDeviceStatus(data.deviceStatus);
      setDesiredState(data.desiredLightState);

      setError("");

    } catch (err) {

      setDeviceStatus("UNAVAILABLE");

      setError("Cannot connect to AquaSmart backend.");

    }
  };

  // ========================================
  // SEND LIGHT COMMAND
  // ========================================

  const sendCommand = async (
    command,
    hex = selectedColor,
    level = brightness,
    live = false
  ) => {

    if (!live) {
      clearTimeout(timer.current);
      pendingColor.current = null;
    }

    const rgb = hexToRGB(hex);

    if (!rgb) {
      setError("Invalid HEX color.");
      return;
    }

    const color = {
      r: Math.round(rgb.r * level / 100),
      g: Math.round(rgb.g * level / 100),
      b: Math.round(rgb.b * level / 100)
    };

    try {

      if (!live) setLoading(true);

      setError("");

      const response = await fetch(
        `${API_URL}/api/light/command`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            command,
            color
          })
        }
      );

      if (!response.ok) {
        throw new Error("Command failed");
      }

      if (!live) {
        await fetchStatus();
      }

    } catch (err) {

      setError("Unable to send command.");

    } finally {

      if (!live) {
        setLoading(false);
      }

    }
  };

  // ========================================
  // THROTTLED LIVE RGB UPDATES
  // ========================================

  const liveUpdate = (hex, level) => {

    if (desiredState !== "ON") return;

    pendingColor.current = {
      hex,
      level
    };

    clearTimeout(timer.current);

    const wait = Math.max(
      0,
      200 - (Date.now() - lastSent.current)
    );

    timer.current = setTimeout(() => {

      const latest = pendingColor.current;

      if (!latest) return;

      pendingColor.current = null;

      lastSent.current = Date.now();

      sendCommand(
        "ON",
        latest.hex,
        latest.level,
        true
      );

    }, wait);

  };

  // ========================================
  // SELECT RGB COLOR
  // ========================================

  const chooseColor = hex => {

    const value = hex.toUpperCase();

    setSelectedColor(value);
    setHexInput(value);

    setError("");

    liveUpdate(value, brightness);

  };

  // ========================================
  // CHANGE BRIGHTNESS
  // ========================================

  const changeBrightness = value => {

    setBrightness(value);

    liveUpdate(selectedColor, value);

  };

  // ========================================
  // APPLY CUSTOM HEX COLOR
  // ========================================

  const applyCustomColor = () => {

    const color = hexToRGB(hexInput);

    if (!color) {

      setError("Enter a valid HEX color.");

      return;
    }

    chooseColor(rgbToHex(color));

  };

  // ========================================
  // INITIAL STATUS + AUTO REFRESH
  // ========================================

  useEffect(() => {

    fetchStatus();

    const interval = setInterval(
      fetchStatus,
      3000
    );

    return () => {

      clearInterval(interval);
      clearTimeout(timer.current);

    };

  }, []);

  // ========================================
  // POWER STATE
  // ========================================

  const isOn = desiredState === "ON";

  // ========================================
  // APPLICATION UI
  // ========================================

  return (

    <SafeAreaView style={styles.container}>

      <StatusBar
        barStyle="light-content"
        backgroundColor="#0B0B0B"
      />

      <ScrollView
        scrollEnabled={scrollEnabled}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >

        {/* ================================= */}
        {/* HOME DASHBOARD */}
        {/* ================================= */}

        {screen === "home" ? (

          <>

            <View style={styles.topRow}>

              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  AS
                </Text>
              </View>

              <View style={styles.pill}>

                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor:
                        deviceStatus === "ONLINE"
                          ? "#35D07F"
                          : "#FF435A"
                    }
                  ]}
                />

                <Text style={styles.pillText}>
                  {deviceStatus}
                </Text>

              </View>

            </View>

            <Text style={styles.greeting}>
              {getGreeting()}
              {"\n"}
              AquaSmart!
            </Text>

            <Text style={styles.roomTitle}>
              Aquarium
            </Text>

            <View style={styles.cardRow}>

              <View style={styles.card}>

                <Text style={styles.cardIcon}>
                  ◈
                </Text>

                <Text style={styles.cardTitle}>
                  Device
                </Text>

                <Text style={styles.cardSub}>
                  ESP32-C3 Mini
                </Text>

              </View>

              <Pressable
                style={styles.card}
                onPress={() => setScreen("light")}
              >

                <Text style={styles.cardIcon}>
                  ☀
                </Text>

                <Text style={styles.cardTitle}>
                  Lights
                </Text>

                <Text style={styles.cardSub}>
                  Tap to control →
                </Text>

              </Pressable>

            </View>

          </>

        ) : (

          <>

            {/* ================================= */}
            {/* LIGHT CONTROL HEADER */}
            {/* ================================= */}

            <View style={styles.lightHeader}>

              <Pressable
                style={styles.backButton}
                onPress={() => setScreen("home")}
              >

                <Text style={styles.backText}>
                  ←
                </Text>

              </Pressable>

              <Text style={styles.lightTitle}>
                AquaSmart
              </Text>

              <View style={{ width: 42 }} />

            </View>

            {/* ================================= */}
            {/* LIGHT CONTROL PANEL */}
            {/* ================================= */}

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

              {/* ================================= */}
              {/* BRIGHTNESS SLIDER */}
              {/* ================================= */}

              <View style={styles.sliderRow}>

                <Text style={styles.sun}>
                  ☀
                </Text>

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

              {/* ================================= */}
              {/* POWER BUTTON */}
              {/* ================================= */}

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

        )}

        {/* ERROR MESSAGE */}

        {error !== "" && (

          <Text style={styles.error}>
            {error}
          </Text>

        )}

      </ScrollView>

    </SafeAreaView>

  );

}

// ==========================================
// RGB COLOR WHEEL COMPONENT
// ==========================================

function ColorWheel({ color, onChange, onDrag }) {

  const size = 260;
  const r = size / 2;

  const pick = event => {

    const dx = event.nativeEvent.locationX - r;
    const dy = event.nativeEvent.locationY - r;

    const hue =
      (Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360;

    const sat = Math.min(
      Math.sqrt(dx * dx + dy * dy) / r,
      1
    );

    onChange(hsToHex(hue, sat));

  };

  const slices = [];

  for (let i = 0; i < 120; i++) {

    const a1 = (i * 3) * Math.PI / 180;
    const a2 = (i * 3 + 3.5) * Math.PI / 180;

    slices.push(

      <Path
        key={i}
        d={`
          M${r},${r}
          L${r + r * Math.cos(a1)},${r + r * Math.sin(a1)}
          A${r},${r} 0 0,1
          ${r + r * Math.cos(a2)},${r + r * Math.sin(a2)}
          Z
        `}
        fill={hsToHex(i * 3, 1)}
      />

    );

  }

  const { h, s } = hexToHS(color);

  const x = r + s * r * Math.cos(h * Math.PI / 180);
  const y = r + s * r * Math.sin(h * Math.PI / 180);

  return (

    <View
      style={{
        width: size,
        height: size,
        alignSelf: "center",
        marginVertical: 25
      }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={e => {
        onDrag(true);
        pick(e);
      }}
      onResponderMove={pick}
      onResponderRelease={() => onDrag(false)}
      onResponderTerminate={() => onDrag(false)}
    >

      <View pointerEvents="none">

        <Svg width={size} height={size}>

          <Defs>

            <RadialGradient
              id="fade"
              cx="50%"
              cy="50%"
              r="50%"
            >

              <Stop
                offset="0"
                stopColor="#FFFFFF"
                stopOpacity="1"
              />

              <Stop
                offset="1"
                stopColor="#FFFFFF"
                stopOpacity="0"
              />

            </RadialGradient>

          </Defs>

          {slices}

          <Circle
            cx={r}
            cy={r}
            r={r}
            fill="url(#fade)"
          />

        </Svg>

        <View
          style={[
            styles.marker,
            {
              left: x - 13,
              top: y - 13,
              backgroundColor: color
            }
          ]}
        />

      </View>

    </View>

  );

}

// ==========================================
// COLOR SWATCH COMPONENT
// ==========================================

function Swatches({ items, selected, onSelect }) {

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

// ==========================================
// APPLICATION STYLES
// ==========================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: "#0B0B0B",
    paddingTop:
      Platform.OS === "android"
        ? StatusBar.currentHeight
        : 0
  },

  content: {
    padding: 20,
    paddingBottom: 40
  },

  // HOME HEADER

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#242424",
    alignItems: "center",
    justifyContent: "center"
  },

  avatarText: {
    color: "#FFF",
    fontWeight: "600"
  },

  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#1C1C1C",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },

  pillText: {
    color: "#FFF",
    fontSize: 12
  },

  greeting: {
    color: "#FFF",
    fontSize: 36,
    fontWeight: "600",
    marginTop: 30,
    marginBottom: 28
  },

  // DASHBOARD CARDS

  roomTitle: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "600",
    marginTop: 22,
    marginBottom: 14
  },

  cardRow: {
    flexDirection: "row",
    gap: 10
  },

  card: {
    flex: 1,
    backgroundColor: "#1C1C1C",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#292929"
  },

  cardIcon: {
    color: "#FFF",
    fontSize: 26,
    marginBottom: 25
  },

  cardTitle: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600"
  },

  cardSub: {
    color: "#858585",
    fontSize: 12,
    marginTop: 4
  },

  // LIGHT HEADER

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

  // CONTROL PANEL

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

  // COLOR WHEEL MARKER

  marker: {
    position: "absolute",
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 3,
    borderColor: "#FFF",
    elevation: 4
  },

  // HEX INPUT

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

  // COLOR PRESETS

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
  },

  // BRIGHTNESS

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

  // POWER BUTTON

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
  },

  // ERROR MESSAGE

  error: {
    color: "#FF8795",
    backgroundColor: "#2D191D",
    borderRadius: 14,
    padding: 14,
    marginTop: 16
  }

});
