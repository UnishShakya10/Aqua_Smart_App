
const API_URL = "http://192.168.110.63:3000";

// Common backend request function
async function apiRequest(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed");
    }

    return data;
  } catch (error) {
    console.error("API Error:", error.message);
    throw error;
  }
}

// Get device and light status
export const getLightStatus = () => {
  return apiRequest("/api/light/status");
};

// Send light ON/OFF and RGB commands
export const sendLightCommand = (command, color) => {
  return apiRequest("/api/light/command", {
    method: "POST",
    body: JSON.stringify({
      command,
      color,
    }),
  });
};

// Get saved schedule
export const getLightSchedule = () => {
  return apiRequest("/api/light/schedule");
};

// Save schedule
export const saveLightSchedule = (schedule) => {
  return apiRequest("/api/light/schedule", {
    method: "POST",
    body: JSON.stringify(schedule),
  });
};
