import React, { memo, useMemo } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

/**
 * Dependency-free gradient: renders `steps` bands of interpolated colour.
 * With ~24 steps across a card the banding is imperceptible, and it works
 * identically on Android, iOS and web without native modules.
 */
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(a: [number, number, number], b: [number, number, number], t: number) {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

interface CucumberGradientProps {
  colors: readonly [string, string];
  /** "vertical" = top → bottom, "horizontal" = left → right. */
  direction?: "vertical" | "horizontal";
  steps?: number;
  style?: StyleProp<ViewStyle>;
}

function CucumberGradientBase({
  colors,
  direction = "vertical",
  steps = 24,
  style,
}: CucumberGradientProps) {
  const bands = useMemo(() => {
    const a = hexToRgb(colors[0]);
    const b = hexToRgb(colors[1]);
    return Array.from({ length: steps }, (_, i) => mix(a, b, i / (steps - 1)));
  }, [colors, steps]);

  return (
    <View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { flexDirection: direction === "vertical" ? "column" : "row" },
        style,
      ]}
    >
      {bands.map((c, i) => (
        <View key={i} style={{ flex: 1, backgroundColor: c }} />
      ))}
    </View>
  );
}

export const CucumberGradient = memo(CucumberGradientBase);
export default CucumberGradient;
