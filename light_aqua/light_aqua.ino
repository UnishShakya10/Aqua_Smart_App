
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// =====================================
// WIFI CONFIGURATION
// =====================================

const char* ssid = "yubraj0007_2.4";
const char* password = "CLFE556C4B";

// =====================================
// AQUASMART BACKEND
// =====================================

// const char* serverURL = "http://192.168.110.63:3000";
const char* serverURL = "http://192.168.1.75:3000";

// =====================================
// RGB LED CONFIGURATION
// =====================================

const int LED_PIN = 8;

String currentLightState = "OFF";

int currentR = 0;
int currentG = 0;
int currentB = 0;

// =====================================
// TIMING
// =====================================

unsigned long lastRequestTime = 0;
const unsigned long requestInterval = 3000;

// =====================================
// WIFI CONNECTION
// =====================================

void connectWiFi() {

  Serial.print("Connecting to Wi-Fi...");

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("Wi-Fi connected!");

  Serial.print("ESP32 IP Address: ");
  Serial.println(WiFi.localIP());

}

// =====================================
// RGB LED CONTROL
// =====================================

void setRGB(int r, int g, int b) {

  r = constrain(r, 0, 255);
  g = constrain(g, 0, 255);
  b = constrain(b, 0, 255);

  rgbLedWrite(LED_PIN, r, g, b);

  currentR = r;
  currentG = g;
  currentB = b;

}

// =====================================
// CHECK COMMAND FROM BACKEND
// =====================================

void checkLightCommand() {

  if (WiFi.status() != WL_CONNECTED) {
    return;
  }

  HTTPClient http;

  String url = String(serverURL) + "/api/device/desired-state";

  http.begin(url);

  int httpCode = http.GET();

  if (httpCode == 200) {

    String response = http.getString();

    Serial.println("Server response:");
    Serial.println(response);

    JsonDocument doc;

    DeserializationError error = deserializeJson(doc, response);

    if (error) {

      Serial.print("JSON parsing failed: ");
      Serial.println(error.c_str());

      http.end();
      return;

    }

    String desiredState = doc["desiredLightState"] | "OFF";

    int r = doc["desiredColor"]["r"] | 0;
    int g = doc["desiredColor"]["g"] | 0;
    int b = doc["desiredColor"]["b"] | 0;

    if (desiredState == "ON") {

      if (
        currentLightState != "ON" ||
        currentR != r ||
        currentG != g ||
        currentB != b
      ) {

        setRGB(r, g, b);

        currentLightState = "ON";

        Serial.println("Light turned ON");

        Serial.print("RGB: ");
        Serial.print(r);
        Serial.print(", ");
        Serial.print(g);
        Serial.print(", ");
        Serial.println(b);

      }

    } else if (desiredState == "OFF") {

      if (currentLightState != "OFF") {

        setRGB(0, 0, 0);

        currentLightState = "OFF";

        Serial.println("Light turned OFF");

      }

    }

  } else {

    Serial.print("HTTP GET failed: ");
    Serial.println(httpCode);

  }

  http.end();

}

// =====================================
// REPORT DEVICE STATUS
// =====================================

void reportLightStatus() {

  if (WiFi.status() != WL_CONNECTED) {
    return;
  }

  HTTPClient http;

  String url = String(serverURL) + "/api/device/status";

  http.begin(url);

  http.addHeader("Content-Type", "application/json");

  JsonDocument doc;

  doc["lightState"] = currentLightState;

  JsonObject color = doc["color"].to<JsonObject>();

  color["r"] = currentR;
  color["g"] = currentG;
  color["b"] = currentB;

  String requestBody;

  serializeJson(doc, requestBody);

  int httpCode = http.POST(requestBody);

  if (httpCode == 200) {

    Serial.println("Device status reported successfully.");

  } else {

    Serial.print("HTTP POST failed: ");
    Serial.println(httpCode);

  }

  http.end();

}

// =====================================
// SETUP
// =====================================

void setup() {

  Serial.begin(115200);

  setRGB(0, 0, 0);

  connectWiFi();

  Serial.println();
  Serial.println("================================");
  Serial.println("AQUASMART RGB CONTROLLER STARTED");
  Serial.println("================================");

}

// =====================================
// MAIN LOOP
// =====================================

void loop() {

  if (WiFi.status() != WL_CONNECTED) {

    Serial.println("Wi-Fi disconnected!");

    WiFi.reconnect();

    delay(5000);

    return;

  }

  if (millis() - lastRequestTime >= requestInterval) {

    lastRequestTime = millis();

    checkLightCommand();

    reportLightStatus();

  }

}
