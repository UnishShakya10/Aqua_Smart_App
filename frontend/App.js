import React, { useEffect, useRef, useState } from "react";

import {
  Text,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  Platform
} from "react-native";

import {
  getLightStatus,
  sendLightCommand,
  getLightSchedule,
  saveLightSchedule
} from "./services/api";

import HomeScreen from "./screens/HomeScreen";
import LightScreen from "./screens/LightScreen";
import ScheduleScreen from "./screens/ScheduleScreen";

import {
  hexToRGB,
  rgbToHex
} from "./utils/colorUtils";

import {
  dateToTime
} from "./utils/timeUtils";

import {
  DAYS
} from "./utils/constants";

export default function App() {
  const [screen, setScreen] = useState("home");
  const [tab, setTab] = useState("Colors");

  const [scrollEnabled, setScrollEnabled] = useState(true);

  const [brightness, setBrightness] = useState(100);

  const [deviceStatus, setDeviceStatus] = useState("CONNECTING");
  const [desiredState, setDesiredState] = useState("OFF");

  const [selectedColor, setSelectedColor] = useState("#00D9C5");
  const [hexInput, setHexInput] = useState("#00D9C5");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lastSent = useRef(0);
  const timer = useRef(null);
  const pendingColor = useRef(null);

  const [schedule, setSchedule] = useState({
    enabled: false,
    onTime: "19:00",
    offTime: "06:00",
    days: [...DAYS]
  });
  const [hasSavedSchedule, setHasSavedSchedule] = useState(false);
  const [isEditingSchedule, setIsEditingSchedule] = useState(true);

  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleSaving, setScheduleSaving] = useState(false);
  const [scheduleError, setScheduleError] = useState("");
  const [scheduleMessage, setScheduleMessage] = useState("");

  const [pickerTarget, setPickerTarget] = useState(null);

  const fetchStatus = async () => {
    try {
      const data = await getLightStatus();

      setDeviceStatus(data.deviceStatus);
      setDesiredState(data.desiredLightState);
      setError("");
    } catch (err) {
      setDeviceStatus("UNAVAILABLE");
      setError("Cannot connect to AquaSmart backend.");
    }
  };

  const loadSchedule = async () => {
    try {
      setScheduleLoading(true);
      setScheduleError("");
      setScheduleMessage("");

      const data = await getLightSchedule();

      if (data.schedule) {
        setSchedule({
          enabled: data.schedule.enabled,
          onTime: data.schedule.onTime,
          offTime: data.schedule.offTime,
          days: data.schedule.days || []
        });
        setHasSavedSchedule(true);
        setIsEditingSchedule(false);
      } else {
        setIsEditingSchedule(true);
      }
    } catch (err) {
      setScheduleError(
        "Unable to load schedule. Check your backend connection."
      );
    } finally {
      setScheduleLoading(false);
    }
  };

  const saveSchedule = async () => {
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (!timePattern.test(schedule.onTime) || !timePattern.test(schedule.offTime)) {
      setScheduleError("Enter valid times in HH:MM format.");
      return;
    }

    if (schedule.onTime === schedule.offTime) {
      setScheduleError("ON time and OFF time cannot be the same.");
      return;
    }

    if (schedule.enabled && schedule.days.length === 0) {
      setScheduleError(
        "Select at least one day for automatic scheduling."
      );
      return;
    }

    try {
      setScheduleSaving(true);
      setScheduleError("");
      setScheduleMessage("");

      const data = await saveLightSchedule(schedule);

      if (!data.success) {
        throw new Error(data.message || "Unable to save schedule.");
      }

      setScheduleMessage("Schedule saved successfully.");

      await fetchStatus();
      setPickerTarget(null);
      setHasSavedSchedule(true);
      setIsEditingSchedule(false);
      setScreen("home");
    } catch (err) {
      setScheduleError(err.message || "Unable to save schedule.");
    } finally {
      setScheduleSaving(false);
    }
  };

  const updateScheduleTime = (field, value) => {
    setSchedule(previous => ({
      ...previous,
      [field]: value
    }));

    setScheduleError("");
    setScheduleMessage("");
  };

  const toggleDay = day => {
    setSchedule(previous => {
      const selected = previous.days.includes(day);

      return {
        ...previous,
        days: selected
          ? previous.days.filter(item => item !== day)
          : [...previous.days, day]
      };
    });

    setScheduleError("");
    setScheduleMessage("");
  };

  const selectAllDays = () => {
    setSchedule(previous => ({
      ...previous,
      days: [...DAYS]
    }));
  };

  const openTimePicker = field => {
    setPickerTarget(field);
  };

  const handleTimeChange = (event, selectedDate) => {
    if (Platform.OS === "android") {
      setPickerTarget(null);
    }

    if (event.type === "set" && selectedDate && pickerTarget) {
      updateScheduleTime(
        pickerTarget,
        dateToTime(selectedDate)
      );
    }
  };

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

      await sendLightCommand(command, color);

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

  const chooseColor = hex => {
    const value = hex.toUpperCase();

    setSelectedColor(value);
    setHexInput(value);
    setError("");

    liveUpdate(value, brightness);
  };

  const changeBrightness = value => {
    setBrightness(value);
    liveUpdate(selectedColor, value);
  };

  const applyCustomColor = () => {
    const color = hexToRGB(hexInput);

    if (!color) {
      setError("Enter a valid HEX color.");
      return;
    }

    chooseColor(rgbToHex(color));
  };

  useEffect(() => {
    fetchStatus();
    loadSchedule();

    const interval = setInterval(fetchStatus, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (screen === "schedule") {
      loadSchedule();
    }
  }, [screen]);

  const isOn = desiredState === "ON";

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
        {screen === "home" ? (
          <HomeScreen
            deviceStatus={deviceStatus}
            schedule={schedule}
            hasSavedSchedule={hasSavedSchedule}
            onOpenLight={() => setScreen("light")}
            onOpenSchedule={() => setScreen("schedule")}
          />
        ) : screen === "schedule" ? (
          <ScheduleScreen
            schedule={schedule}
            setSchedule={setSchedule}
            pickerTarget={pickerTarget}
            setPickerTarget={setPickerTarget}
            openTimePicker={openTimePicker}
            handleTimeChange={handleTimeChange}
            toggleDay={toggleDay}
            selectAllDays={selectAllDays}
            saveSchedule={saveSchedule}
            scheduleSaving={scheduleSaving}
            scheduleLoading={scheduleLoading}
            scheduleMessage={scheduleMessage}
            scheduleError={scheduleError}
            setScheduleError={setScheduleError}
            setScheduleMessage={setScheduleMessage}
            setScreen={setScreen}
            updateScheduleTime={updateScheduleTime}
            hasSavedSchedule={hasSavedSchedule}
            isEditingSchedule={isEditingSchedule}
            setIsEditingSchedule={setIsEditingSchedule}
          />
        ) : (
          <LightScreen
            tab={tab}
            setTab={setTab}
            selectedColor={selectedColor}
            chooseColor={chooseColor}
            hexInput={hexInput}
            setHexInput={setHexInput}
            applyCustomColor={applyCustomColor}
            brightness={brightness}
            changeBrightness={changeBrightness}
            isOn={isOn}
            loading={loading}
            sendCommand={sendCommand}
            setScreen={setScreen}
            setScrollEnabled={setScrollEnabled}
          />
        )}

        {error !== "" && (
          <Text style={styles.error}>
            {error}
          </Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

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

  error: {
    color: "#FF8795",
    backgroundColor: "#2D191D",
    borderRadius: 14,
    padding: 14,
    marginTop: 16
  }
});
