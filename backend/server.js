
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// =====================================
// CONFIGURATION
// =====================================

const TIME_ZONE = "Asia/Kathmandu";

const DAYS = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat"
];

const SCHEDULE_FILE =
  process.env.SCHEDULE_FILE || path.join(__dirname, "schedule.json");

// =====================================
// DEVICE STATE
// =====================================

let desiredLightState = "OFF";
let actualLightState = "OFF";

let desiredColor = {
  r: 0,
  g: 217,
  b: 197
};

let actualColor = {
  r: 0,
  g: 0,
  b: 0
};

let lastSeen = null;

// =====================================
// SCHEDULE CONFIGURATION
// =====================================

const DEFAULT_SCHEDULE = {
  enabled: false,
  onTime: "19:00",
  offTime: "06:00",
  days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
};

let schedule = { ...DEFAULT_SCHEDULE };

// Tracks the last calculated schedule state.
// This allows manual commands to remain active
// until the next scheduled transition.

let lastScheduledState = null;

// =====================================
// LOAD SAVED SCHEDULE
// =====================================

function loadSchedule() {

  try {

    if (fs.existsSync(SCHEDULE_FILE)) {

      const saved = JSON.parse(
        fs.readFileSync(SCHEDULE_FILE, "utf8")
      );

      schedule = validateSchedule({
        ...DEFAULT_SCHEDULE,
        ...saved
      });

      console.log("Saved schedule loaded.");

    } else {

      saveSchedule();

    }

  } catch (error) {

    console.error("Could not load schedule:", error.message);

    schedule = { ...DEFAULT_SCHEDULE };

  }

}

// =====================================
// SAVE SCHEDULE
// =====================================

function saveSchedule() {

  fs.writeFileSync(
    SCHEDULE_FILE,
    JSON.stringify(schedule, null, 2)
  );

}

// =====================================
// VALIDATION FUNCTIONS
// =====================================

function isValidTime(time) {

  if (typeof time !== "string") return false;

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return false;
  }

  return true;

}

function isValidDays(days) {

  return (
    Array.isArray(days) &&
    days.every(day => DAYS.includes(day)) &&
    new Set(days).size === days.length
  );

}

function validateSchedule(data) {

  if (
    typeof data.enabled !== "boolean" ||
    !isValidTime(data.onTime) ||
    !isValidTime(data.offTime) ||
    !isValidDays(data.days) ||
    data.onTime === data.offTime
  ) {

    throw new Error("Invalid schedule configuration.");

  }

  return {
    enabled: data.enabled,
    onTime: data.onTime,
    offTime: data.offTime,
    days: data.days
  };

}

// =====================================
// GET NEPAL LOCAL TIME
// =====================================

function getNepalTime() {

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());

  const result = {};

  parts.forEach(part => {
    result[part.type] = part.value;
  });

  return {
    day: result.weekday,
    hour: Number(result.hour),
    minute: Number(result.minute)
  };

}

// =====================================
// AUTOMATIC SCHEDULE CALCULATION
// =====================================

function getScheduledState() {

  if (!schedule.enabled || schedule.days.length === 0) {
    return "OFF";
  }

  const now = getNepalTime();

  const currentDay = DAYS.indexOf(now.day);

  const previousDay = DAYS[
    (currentDay + 6) % 7
  ];

  const currentMinutes =
    now.hour * 60 + now.minute;

  const [onHour, onMinute] =
    schedule.onTime.split(":").map(Number);

  const [offHour, offMinute] =
    schedule.offTime.split(":").map(Number);

  const onMinutes =
    onHour * 60 + onMinute;

  const offMinutes =
    offHour * 60 + offMinute;

  const todaySelected =
    schedule.days.includes(now.day);

  const previousDaySelected =
    schedule.days.includes(previousDay);

  // Overnight schedule, e.g. 19:00 to 06:00

  if (onMinutes > offMinutes) {

    if (todaySelected && currentMinutes >= onMinutes) {
      return "ON";
    }

    if (previousDaySelected && currentMinutes < offMinutes) {
      return "ON";
    }

    return "OFF";

  }

  // Same-day schedule, e.g. 08:00 to 20:00

  if (
    todaySelected &&
    currentMinutes >= onMinutes &&
    currentMinutes < offMinutes
  ) {

    return "ON";

  }

  return "OFF";

}

// =====================================
// APPLY AUTOMATIC SCHEDULE
// =====================================

function updateScheduledLight(force = false) {

  const scheduledState = getScheduledState();

  // Only change the light when the schedule
  // changes state, or when forced.

  if (
    force ||
    scheduledState !== lastScheduledState
  ) {

    desiredLightState = scheduledState;

    lastScheduledState = scheduledState;

    console.log(
      `[SCHEDULE] Light automatically set to ${scheduledState}`
    );

  }

}

// =====================================
// START SCHEDULE SYSTEM
// =====================================

loadSchedule();

// Apply current schedule immediately on startup.

updateScheduledLight(true);

// Check schedule every second.

setInterval(() => {

  updateScheduledLight();

}, 1000);

// =====================================
// RGB VALIDATION
// =====================================

function isValidColor(color) {

  return (
    color &&
    ["r", "g", "b"].every(
      key =>
        Number.isInteger(color[key]) &&
        color[key] >= 0 &&
        color[key] <= 255
    )
  );

}

// =====================================
// HOME
// =====================================

app.get("/", (req, res) => {

  res.send("Welcome to AquaSmart API!");

});

// =====================================
// HEALTH CHECK
// =====================================

app.get("/api/health", (req, res) => {

  res.json({
    success: true,
    message: "AquaSmart server is running!",
    status: "online"
  });

});

// =====================================
// GET LIGHT SCHEDULE
// =====================================

app.get("/api/light/schedule", (req, res) => {

  res.json({

    success: true,

    schedule,

    scheduledLightState: getScheduledState(),

    timezone: TIME_ZONE

  });

});

// =====================================
// CREATE OR UPDATE LIGHT SCHEDULE
// =====================================

app.post("/api/light/schedule", (req, res) => {

  try {

    const updatedSchedule = validateSchedule({
      ...schedule,
      ...req.body
    });

    schedule = updatedSchedule;

    saveSchedule();

    // Recalculate immediately after saving.

    updateScheduledLight(true);

    res.json({

      success: true,

      message: "Light schedule saved successfully.",

      schedule,

      desiredLightState,

      scheduledLightState: getScheduledState()

    });

  } catch (error) {

    res.status(400).json({

      success: false,

      message: error.message

    });

  }

});

// =====================================
// APP SENDS MANUAL LIGHT COMMAND
// =====================================

app.post("/api/light/command", (req, res) => {

  const { command, color } = req.body;

  if (!["ON", "OFF"].includes(command)) {

    return res.status(400).json({
      success: false,
      message: "Invalid command. Use ON or OFF."
    });

  }

  if (color !== undefined) {

    if (!isValidColor(color)) {

      return res.status(400).json({
        success: false,
        message: "Invalid RGB color."
      });

    }

    desiredColor = {
      r: color.r,
      g: color.g,
      b: color.b
    };

  }

  // Manual command temporarily overrides
  // the schedule until its next state transition.

  desiredLightState = command;

  res.json({

    success: true,

    message: `Light command ${command} received.`,

    desiredLightState,

    desiredColor

  });

});

// =====================================
// ESP32 GETS DESIRED STATE
// =====================================

app.get("/api/device/desired-state", (req, res) => {

  res.json({

    desiredLightState,

    desiredColor

  });

});

// =====================================
// ESP32 REPORTS ACTUAL STATUS
// =====================================

app.post("/api/device/status", (req, res) => {

  const { lightState, color } = req.body;

  if (!["ON", "OFF"].includes(lightState)) {

    return res.status(400).json({
      success: false,
      message: "Invalid light state."
    });

  }

  if (color !== undefined && !isValidColor(color)) {

    return res.status(400).json({
      success: false,
      message: "Invalid RGB color."
    });

  }

  actualLightState = lightState;

  if (color !== undefined) {

    actualColor = {
      r: color.r,
      g: color.g,
      b: color.b
    };

  }

  lastSeen = Date.now();

  res.json({

    success: true,

    message: "Device status updated.",

    actualLightState,

    actualColor

  });

});

// =====================================
// APP GETS LIVE STATUS
// =====================================

app.get("/api/light/status", (req, res) => {

  const deviceOnline =
    lastSeen !== null &&
    Date.now() - lastSeen < 15000;

  res.json({

    deviceStatus: deviceOnline ? "ONLINE" : "OFFLINE",

    desiredLightState,
    actualLightState,

    desiredColor,
    actualColor,

    lastSeen,

    scheduleEnabled: schedule.enabled,

    scheduledLightState: getScheduledState()

  });

});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {

  console.log("--------------------------------");
  console.log("AQUASMART BACKEND STARTED");
  console.log(`Server running on port ${PORT}`);
  console.log(`Timezone: ${TIME_ZONE}`);
  console.log("--------------------------------");

});
