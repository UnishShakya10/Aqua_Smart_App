
import React from "react";

import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  Platform,
  StyleSheet,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";

import { DAYS } from "../utils/constants";
import {
  timeToDate,
  formatDisplayTime,
} from "../utils/timeUtils";

export default function ScheduleScreen({
  schedule,
  setSchedule,
  pickerTarget,
  setPickerTarget,
  openTimePicker,
  handleTimeChange,
  toggleDay,
  selectAllDays,
  saveSchedule,
  scheduleSaving,
  scheduleLoading,
  scheduleMessage,
  scheduleError,
  setScheduleError,
  setScheduleMessage,
  setScreen,
  updateScheduleTime,
  hasSavedSchedule,
  isEditingSchedule,
  setIsEditingSchedule,
}) {
  if (hasSavedSchedule && !isEditingSchedule) {
    return (
      <>
        <View style={styles.lightHeader}>
          <Pressable
            style={styles.backButton}
            onPress={() => setScreen("home")}
          >
            <Text style={styles.backText}>←</Text>
          </Pressable>

          <Text style={styles.lightTitle}>
            Schedule
          </Text>

          <View style={{ width: 42 }} />
        </View>

        <View style={styles.schedulePanel}>
          <Text style={styles.scheduleHeading}>
            Saved Schedule
          </Text>

          <Text style={styles.scheduleSubheading}>
            Your aquarium lighting schedule
          </Text>

          <View style={styles.scheduleStatusRow}>
            <View
              style={[
                styles.scheduleStatusDot,
                {
                  backgroundColor: schedule.enabled
                    ? "#35D07F"
                    : "#777777"
                }
              ]}
            />

            <Text style={styles.scheduleStatusText}>
              {schedule.enabled
                ? "AUTOMATION ENABLED"
                : "AUTOMATION DISABLED"}
            </Text>
          </View>

          <View style={styles.scheduleDivider} />

          <View style={styles.savedTimeBox}>
            <Text style={styles.savedTimeLabel}>LIGHT ON</Text>
            <Text style={styles.savedTimeValue}>
              {formatDisplayTime(schedule.onTime)}
            </Text>
          </View>

          <View style={styles.savedTimeBox}>
            <Text style={styles.savedTimeLabel}>LIGHT OFF</Text>
            <Text style={styles.savedTimeValue}>
              {formatDisplayTime(schedule.offTime)}
            </Text>
          </View>

          <View style={styles.scheduleDivider} />

          <Text style={styles.sectionLabel}>ACTIVE DAYS</Text>
          <Text style={styles.savedDaysText}>
            {schedule.days.length === 7
              ? "Every day"
              : schedule.days.length === 0
                ? "No days selected"
                : schedule.days.join(", ")}
          </Text>

          <Pressable
            style={styles.editScheduleButton}
            onPress={() => setIsEditingSchedule(true)}
          >
            <Text style={styles.editScheduleButtonText}>
              EDIT SCHEDULE
            </Text>
          </Pressable>
        </View>
      </>
    );
  }

  return (
    <>
      {/* SCHEDULE HEADER */}

      <View style={styles.lightHeader}>
        <Pressable
          style={styles.backButton}
          onPress={() => {
            setPickerTarget(null);
            setScreen("home");
          }}
        >
          <Text style={styles.backText}>←</Text>
        </Pressable>

        <Text style={styles.lightTitle}>
          Schedule
        </Text>

        <View style={{ width: 42 }} />
      </View>

      {/* SCHEDULE PANEL */}

      <View style={styles.schedulePanel}>

        {/* AUTOMATION HEADING */}

        <View style={styles.scheduleHeadingRow}>
          <View>
            <Text style={styles.scheduleHeading}>
              Light Automation
            </Text>

            <Text style={styles.scheduleSubheading}>
              Automatically control your aquarium lights
            </Text>
          </View>

          <Pressable
            style={[
              styles.toggle,
              schedule.enabled && styles.toggleActive
            ]}
            onPress={() => {
              setSchedule(previous => ({
                ...previous,
                enabled: !previous.enabled
              }));

              setScheduleError("");
              setScheduleMessage("");
            }}
          >
            <View
              style={[
                styles.toggleCircle,
                schedule.enabled && styles.toggleCircleActive
              ]}
            />
          </Pressable>
        </View>

        {/* AUTOMATION STATUS */}

        <View style={styles.scheduleStatusRow}>
          <View
            style={[
              styles.scheduleStatusDot,
              {
                backgroundColor: schedule.enabled
                  ? "#35D07F"
                  : "#777777"
              }
            ]}
          />

          <Text style={styles.scheduleStatusText}>
            {schedule.enabled
              ? "AUTOMATION ENABLED"
              : "AUTOMATION DISABLED"}
          </Text>
        </View>

        <View style={styles.scheduleDivider} />

        {/* LIGHT ON */}

        <Text style={styles.sectionLabel}>
          LIGHT ON
        </Text>

        <View style={styles.timeButton}>
          <View>
            <Text style={styles.timeLabel}>
              Switch lights ON
            </Text>

            <TextInput
              style={styles.timeValue}
              value={schedule.onTime}
              onChangeText={value => updateScheduleTime("onTime", value)}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              placeholder="19:00"
              placeholderTextColor="#777"
            />
          </View>

          <Pressable
            style={styles.editButton}
            onPress={() => openTimePicker("onTime")}
          >
            <Text style={styles.editText}>
              EDIT  ›
            </Text>
          </Pressable>
        </View>

        {/* LIGHT OFF */}

        <Text style={[styles.sectionLabel, { marginTop: 20 }]}>
          LIGHT OFF
        </Text>

        <View style={styles.timeButton}>
          <View>
            <Text style={styles.timeLabel}>
              Switch lights OFF
            </Text>

            <TextInput
              style={styles.timeValue}
              value={schedule.offTime}
              onChangeText={value => updateScheduleTime("offTime", value)}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              placeholder="06:00"
              placeholderTextColor="#777"
            />
          </View>

          <Pressable
            style={styles.editButton}
            onPress={() => openTimePicker("offTime")}
          >
            <Text style={styles.editText}>
              EDIT  ›
            </Text>
          </Pressable>
        </View>

        {/* TIME PICKER */}

        {pickerTarget && (
          <View style={styles.pickerContainer}>
            <Text style={styles.pickerTitle}>
              Select {pickerTarget === "onTime" ? "ON" : "OFF"} time
            </Text>

            <DateTimePicker
              value={timeToDate(schedule[pickerTarget])}
              mode="time"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              is24Hour={true}
              onChange={handleTimeChange}
            />

            {Platform.OS === "ios" && (
              <Pressable
                style={styles.pickerDone}
                onPress={() => setPickerTarget(null)}
              >
                <Text style={styles.pickerDoneText}>
                  Done
                </Text>
              </Pressable>
            )}
          </View>
        )}

        <View style={styles.scheduleDivider} />

        {/* WEEKDAY SELECTION */}

        <View style={styles.daysHeadingRow}>
          <View>
            <Text style={styles.scheduleHeading}>
              Repeat
            </Text>

            <Text style={styles.scheduleSubheading}>
              Choose the days for your schedule
            </Text>
          </View>

          <Pressable onPress={selectAllDays}>
            <Text style={styles.selectAllText}>
              ALL DAYS
            </Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daysScrollContent}
        >
          <View style={styles.daysRow}>
            {DAYS.map(day => {
              const selected = schedule.days.includes(day);

              return (
                <Pressable
                  key={day}
                  style={[
                    styles.dayButton,
                    selected && styles.dayButtonActive
                  ]}
                  onPress={() => toggleDay(day)}
                >
                  <Text
                    style={[
                      styles.dayText,
                      selected && styles.dayTextActive
                    ]}
                  >
                    {day.substring(0, 1)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <Text style={styles.selectedDaysText}>
          {schedule.days.length === 7
            ? "Every day"
            : schedule.days.length === 0
              ? "No days selected"
              : schedule.days.join(", ")}
        </Text>

        <View style={styles.scheduleDivider} />

        {/* SCHEDULE SUMMARY */}

        <Text style={styles.sectionLabel}>
          SCHEDULE SUMMARY
        </Text>

        <View style={styles.summaryBox}>
          <Text style={styles.summaryText}>
            Lights ON at{" "}
            <Text style={styles.summaryHighlight}>
              {formatDisplayTime(schedule.onTime)}
            </Text>
          </Text>

          <Text style={styles.summaryText}>
            Lights OFF at{" "}
            <Text style={styles.summaryHighlight}>
              {formatDisplayTime(schedule.offTime)}
            </Text>
          </Text>

          <Text style={styles.summaryNote}>
            Time zone: Asia/Kathmandu
          </Text>
        </View>

        {/* SAVE BUTTON */}

        <Pressable
          style={[
            styles.saveButton,
            scheduleSaving && styles.disabled
          ]}
          disabled={scheduleSaving || scheduleLoading}
          onPress={saveSchedule}
        >
          <Text style={styles.saveButtonText}>
            {scheduleSaving
              ? "Saving..."
              : "SAVE SCHEDULE"}
          </Text>
        </Pressable>

        {/* SUCCESS MESSAGE */}

        {scheduleMessage !== "" && (
          <Text style={styles.successMessage}>
            {scheduleMessage}
          </Text>
        )}

        {/* ERROR MESSAGE */}

        {scheduleError !== "" && (
          <Text style={styles.scheduleError}>
            {scheduleError}
          </Text>
        )}

        {/* LOADING MESSAGE */}

        {scheduleLoading && (
          <Text style={styles.loadingText}>
            Loading saved schedule...
          </Text>
        )}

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

  schedulePanel: {
    backgroundColor: "#1C1C1C",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "#292929"
  },

  scheduleHeadingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  scheduleHeading: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600"
  },

  scheduleSubheading: {
    color: "#858585",
    fontSize: 11,
    marginTop: 5,
    maxWidth: 230
  },

  toggle: {
    width: 48,
    height: 27,
    borderRadius: 15,
    backgroundColor: "#444444",
    justifyContent: "center",
    padding: 3
  },

  toggleActive: {
    backgroundColor: "#00D9C5"
  },

  toggleCircle: {
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: "#FFFFFF"
  },

  toggleCircleActive: {
    alignSelf: "flex-end"
  },

  scheduleStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 17,
    gap: 8
  },

  scheduleStatusDot: {
    width: 7,
    height: 7,
    borderRadius: 4
  },

  scheduleStatusText: {
    color: "#A0A0A0",
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: "600"
  },

  scheduleDivider: {
    height: 1,
    backgroundColor: "#333333",
    marginVertical: 22
  },

  sectionLabel: {
    color: "#858585",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.2,
    marginBottom: 10
  },

  timeButton: {
    backgroundColor: "#272727",
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  timeLabel: {
    color: "#858585",
    fontSize: 12
  },

  timeValue: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "600",
    marginTop: 5,
    width: 120,
    height: 38,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "#303030"
  },

  editText: {
    color: "#00D9C5",
    fontSize: 11,
    fontWeight: "600"
  },

  editButton: {
    minWidth: 58,
    minHeight: 38,
    alignItems: "flex-end",
    justifyContent: "center"
  },

  pickerContainer: {
    backgroundColor: "#272727",
    borderRadius: 16,
    padding: 12,
    marginTop: 15,
    alignItems: "center"
  },

  pickerTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8
  },

  pickerDone: {
    backgroundColor: "#00D9C5",
    borderRadius: 10,
    paddingHorizontal: 25,
    paddingVertical: 10,
    marginTop: 8
  },

  pickerDoneText: {
    color: "#000000",
    fontWeight: "700"
  },

  daysHeadingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  selectAllText: {
    color: "#00D9C5",
    fontSize: 10,
    fontWeight: "700"
  },

  daysRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },

  daysScrollContent: {
    minWidth: "100%",
    paddingVertical: 4,
    marginTop: 16
  },

  dayButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#303030",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#404040"
  },

  dayButtonActive: {
    backgroundColor: "#00D9C5",
    borderColor: "#00D9C5"
  },

  dayText: {
    color: "#AAAAAA",
    fontSize: 12,
    fontWeight: "600"
  },

  dayTextActive: {
    color: "#000000"
  },

  selectedDaysText: {
    color: "#858585",
    fontSize: 11,
    marginTop: 13
  },

  summaryBox: {
    backgroundColor: "#272727",
    borderRadius: 15,
    padding: 15,
    gap: 9
  },

  summaryText: {
    color: "#AAAAAA",
    fontSize: 13
  },

  summaryHighlight: {
    color: "#00D9C5",
    fontWeight: "700"
  },

  summaryNote: {
    color: "#777777",
    fontSize: 10,
    marginTop: 5
  },

  saveButton: {
    backgroundColor: "#00D9C5",
    borderRadius: 15,
    padding: 17,
    alignItems: "center",
    marginTop: 22
  },

  saveButtonText: {
    color: "#000000",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1
  },

  successMessage: {
    color: "#35D07F",
    textAlign: "center",
    fontSize: 12,
    marginTop: 14
  },

  scheduleError: {
    color: "#FF8795",
    backgroundColor: "#2D191D",
    borderRadius: 12,
    padding: 12,
    marginTop: 14,
    fontSize: 12,
  },

  loadingText: {
    color: "#858585",
    textAlign: "center",
    fontSize: 12,
    marginTop: 12
  },

  savedTimeBox: {
    backgroundColor: "#272727",
    borderRadius: 15,
    padding: 14,
    marginBottom: 10
  },

  savedTimeLabel: {
    color: "#858585",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.2,
    marginBottom: 5
  },

  savedTimeValue: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "600"
  },

  savedDaysText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600"
  },

  editScheduleButton: {
    backgroundColor: "#00D9C5",
    borderRadius: 15,
    padding: 17,
    alignItems: "center",
    marginTop: 22
  },

  editScheduleButtonText: {
    color: "#000000",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1
  },

  disabled: {
    opacity: 0.5
  },

});
