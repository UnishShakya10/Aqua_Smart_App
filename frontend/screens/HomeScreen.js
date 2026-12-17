
import React from "react";

import {
  View,
  Text,
  Image,
  StyleSheet,
} from "react-native";

import DeviceCard from "../components/DeviceCard";
import LightCard from "../components/LightCard";
import ScheduleCard from "../components/ScheduleCard";
import { getGreeting } from "../utils/timeUtils";

export default function HomeScreen({
  deviceStatus,
  schedule,
  hasSavedSchedule,
  onOpenLight,
  onOpenSchedule,
}) {
  return (
    <View>
      <View style={styles.topRow}>
        <View style={styles.avatar}>
          <Image
            source={require("../assets/aqua_logo.jpeg")}
            style={styles.avatarImage}
            resizeMode="contain"
          />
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
        <DeviceCard />

        <LightCard onPress={onOpenLight} />

        <ScheduleCard
          schedule={schedule}
          hasSavedSchedule={hasSavedSchedule}
          onPress={onOpenSchedule}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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

  avatarImage: {
    width: 38,
    height: 38,
    borderRadius: 19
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
    fontSize: 32,
    fontWeight: "600",
    marginTop: 24,
    marginBottom: 20
  },

  roomTitle: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 12
  },

  cardRow: {
    flexDirection: "column",
    gap: 10
  }
});
