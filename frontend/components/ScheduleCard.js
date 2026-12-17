
import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { formatDisplayTime } from "../utils/timeUtils";

export default function ScheduleCard({ schedule, hasSavedSchedule, onPress }) {
  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
    >
      <Text style={styles.cardIcon}>◷</Text>

      <Text style={styles.cardTitle}>
        Schedule
      </Text>

      {hasSavedSchedule ? (
        <>
          <Text style={styles.cardSub}>
            ON {formatDisplayTime(schedule.onTime)}
            {"\n"}
            OFF {formatDisplayTime(schedule.offTime)}
          </Text>

          <Text style={styles.editButton}>
            Edit Schedule →
          </Text>
        </>
      ) : (
        <Text style={styles.cardSub}>
          Add Schedule →
        </Text>
      )}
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
    marginTop: 4,
    lineHeight: 14
  },

  editButton: {
    color: "#00D9C5",
    fontSize: 10,
    fontWeight: "700",
    marginTop: 8
  }
});
