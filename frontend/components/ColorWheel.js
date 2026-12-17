
import React from "react";

import {
  View,
  StyleSheet,
} from "react-native";

import Svg, {
  Path,
  Circle,
  Defs,
  RadialGradient,
  Stop,
} from "react-native-svg";

import { hsToHex, hexToHS } from "../utils/colorUtils";

export default function ColorWheel({ color, onChange, onDrag }) {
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
      style={styles.container}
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

const styles = StyleSheet.create({
  container: {
    width: 260,
    height: 260,
    alignSelf: "center",
    marginVertical: 25
  },

  marker: {
    position: "absolute",
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 3,
    borderColor: "#FFF",
    elevation: 4
  }
});
