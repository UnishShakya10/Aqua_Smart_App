
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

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
// APP SENDS LIGHT COMMAND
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
        message: "Invalid RGB color. Values must be integers from 0 to 255."
      });

    }

    desiredColor = {
      r: color.r,
      g: color.g,
      b: color.b
    };

  }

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

    lastSeen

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
  console.log("--------------------------------");

});
