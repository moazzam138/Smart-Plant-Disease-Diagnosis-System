import React, { memo, useEffect, useRef } from "react";
import { Animated, Easing, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { CUCUMBER_COLORS } from "../theme/colors";

/* -------------------------------------------------------------------------- */
/*  Palmate cucumber leaf — five pointed lobes radiating from a heart base.   */
/*  Built from plain Views (no SVG dependency).                               */
/* -------------------------------------------------------------------------- */

// Broad, overlapping lobes give the shallow-lobed, heart-like silhouette of a
// cucumber leaf (rather than narrow leaflets).
const LOBES = [
  { angle: -68, scale: 0.68 },
  { angle: -34, scale: 0.88 },
  { angle: 34, scale: 0.88 },
  { angle: 68, scale: 0.68 },
  { angle: 0, scale: 1 },
];
const LOBE_WIDTH = 0.98; // width / length of each lobe

interface CucumberLeafProps {
  size: number;
  fill?: string;
  edge?: string;
  vein?: string;
  stem?: string;
  style?: StyleProp<ViewStyle>;
}

function CucumberLeafBase({
  size,
  fill = "#138A5F",
  edge = CUCUMBER_COLORS.mint,
  vein = "#9CF7D2",
  stem = "#2FBF85",
  style,
}: CucumberLeafProps) {
  const cx = size / 2;
  const cy = size * 0.66;
  const L = size * 0.45;
  const edgeW = Math.max(1.5, size * 0.018);

  // One lobe: an almond rotated 45deg (pointed tip at the top), squeezed to
  // LOBE_WIDTH and rotated about the leaf base.
  const renderLobe = (angle: number, scale: number, color: string, inflate: number, key: string) => {
    const len = L * scale + inflate;
    const w = L * scale * LOBE_WIDTH + inflate;
    const s = len / Math.SQRT2;
    return (
      <View
        key={key}
        style={{
          position: "absolute",
          left: cx - w / 2,
          top: cy - len + inflate * 0.35,
          width: w,
          height: len,
          transform: [{ rotate: `${angle}deg` }],
          transformOrigin: "50% 100%",
        }}
      >
        <View
          style={{
            position: "absolute",
            width: s,
            height: s,
            left: (w - s) / 2,
            top: (len - s) / 2,
            backgroundColor: color,
            borderTopRightRadius: s,
            borderBottomLeftRadius: s,
            borderTopLeftRadius: s * 0.08,
            borderBottomRightRadius: s * 0.08,
            transform: [{ scaleX: w / len }, { rotate: "45deg" }],
          }}
        />
      </View>
    );
  };

  return (
    <View pointerEvents="none" style={[{ width: size, height: size }, style]}>
      {/* petiole (leaf stalk) */}
      <View
        style={{
          position: "absolute",
          left: cx - 1.5,
          top: cy - 2,
          width: 3,
          height: size * 0.3,
          borderRadius: 2,
          backgroundColor: stem,
          transform: [{ rotate: "14deg" }],
          transformOrigin: "50% 0%",
        }}
      />

      {/* edge pass, then fill pass — gives one clean outline around the merged blade */}
      {LOBES.map(({ angle, scale }, i) => renderLobe(angle, scale, edge, edgeW * 2, `e${i}`))}
      <View
        style={{
          position: "absolute",
          left: cx - L * 0.3 - edgeW,
          top: cy - L * 0.34 - edgeW,
          width: L * 0.6 + edgeW * 2,
          height: L * 0.5 + edgeW * 2,
          borderRadius: L * 0.3,
          backgroundColor: edge,
        }}
      />
      {LOBES.map(({ angle, scale }, i) => renderLobe(angle, scale, fill, 0, `f${i}`))}
      <View
        style={{
          position: "absolute",
          left: cx - L * 0.3,
          top: cy - L * 0.34,
          width: L * 0.6,
          height: L * 0.5,
          borderRadius: L * 0.3,
          backgroundColor: fill,
        }}
      />

      {/* palmate veins radiating from the base */}
      {LOBES.map(({ angle, scale }, i) => {
        const len = L * scale * 0.86;
        return (
          <View
            key={`v${i}`}
            style={{
              position: "absolute",
              left: cx - 0.75,
              top: cy - len,
              width: 1.5,
              height: len,
              borderRadius: 1,
              backgroundColor: vein,
              opacity: angle === 0 ? 0.85 : 0.6,
              transform: [{ rotate: `${angle}deg` }],
              transformOrigin: "50% 100%",
            }}
          >
            {[0.3, 0.55].map((p) => (
              <React.Fragment key={p}>
                <View
                  style={{
                    position: "absolute",
                    right: 0.75,
                    top: len * p,
                    width: len * 0.2,
                    height: 1,
                    backgroundColor: vein,
                    opacity: 0.6,
                    transform: [{ rotate: "-35deg" }],
                    transformOrigin: "100% 50%",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    left: 0.75,
                    top: len * p,
                    width: len * 0.2,
                    height: 1,
                    backgroundColor: vein,
                    opacity: 0.6,
                    transform: [{ rotate: "35deg" }],
                    transformOrigin: "0% 50%",
                  }}
                />
              </React.Fragment>
            ))}
          </View>
        );
      })}

      <View
        style={{
          position: "absolute",
          left: cx - 3,
          top: cy - 3,
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: vein,
          opacity: 0.9,
        }}
      />
    </View>
  );
}

export const CucumberLeaf = memo(CucumberLeafBase);

/* -------------------------------------------------------------------------- */
/*  Small decorative pieces                                                    */
/* -------------------------------------------------------------------------- */

/** Simple almond-shaped leaf used for background decoration. */
export function BotanicalLeaf({
  size,
  color = CUCUMBER_COLORS.primary,
  rotate = 0,
  opacity = 0.12,
  outline = false,
  style,
}: {
  size: number;
  color?: string;
  rotate?: number;
  opacity?: number;
  outline?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          opacity,
          borderTopLeftRadius: size,
          borderBottomRightRadius: size,
          transform: [{ rotate: `${rotate}deg` }],
        },
        outline
          ? { borderWidth: 1.5, borderColor: color }
          : { backgroundColor: color },
        style,
      ]}
    />
  );
}

/** A curling cucumber tendril (half-arc + quarter-arc). */
export function Tendril({
  size,
  color = CUCUMBER_COLORS.primary,
  opacity = 0.35,
  rotate = 0,
  style,
}: {
  size: number;
  color?: string;
  opacity?: number;
  rotate?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      pointerEvents="none"
      style={[
        { position: "absolute", width: size, height: size, opacity, transform: [{ rotate: `${rotate}deg` }] },
        style,
      ]}
    >
      <View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1.5,
          borderColor: color,
          borderLeftColor: "transparent",
          borderBottomColor: "transparent",
        }}
      />
      <View
        style={{
          position: "absolute",
          left: size * 0.25,
          top: size * 0.25,
          width: size * 0.5,
          height: size * 0.5,
          borderRadius: size / 4,
          borderWidth: 1.5,
          borderColor: color,
          borderRightColor: "transparent",
          borderTopColor: "transparent",
        }}
      />
    </View>
  );
}

/** Subtle botanical backdrop placed behind screen headers. */
export function BotanicalBackdrop({ height = 260 }: { height?: number }) {
  return (
    <View pointerEvents="none" style={[styles.backdrop, { height }]}>
      <View style={styles.backdropGlow} />
      <View style={styles.backdropGlowLime} />
      <BotanicalLeaf size={120} rotate={-20} opacity={0.05} style={{ top: -30, right: -36 }} />
      <BotanicalLeaf size={70} rotate={40} opacity={0.06} outline style={{ top: 70, right: 46 }} />
      <BotanicalLeaf size={46} rotate={-60} opacity={0.05} color={CUCUMBER_COLORS.lime} style={{ top: 18, left: -14 }} />
      <Tendril size={44} rotate={20} opacity={0.12} style={{ top: 130, right: 10 }} />
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero visual: leaf in a lens with viewfinder corners and a scan line        */
/* -------------------------------------------------------------------------- */

export function LeafScanner({ size = 118, animated = true }: { size?: number; animated?: boolean }) {
  const sweep = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(sweep, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(sweep, {
          toValue: 0,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [animated, sweep]);

  const inner = size - 22;
  const translateY = sweep.interpolate({
    inputRange: [0, 1],
    outputRange: [-inner * 0.36, inner * 0.36],
  });

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {/* outer halo rings */}
      <View style={[styles.ring, { width: size, height: size, borderRadius: size / 2, opacity: 0.35 }]} />
      <View
        style={[
          styles.ringSolid,
          { width: inner, height: inner, borderRadius: inner / 2 },
        ]}
      />

      <CucumberLeaf size={inner * 0.86} style={{ position: "absolute", top: (size - inner * 0.86) / 2 - 2 }} />

      {/* viewfinder corners */}
      {(["tl", "tr", "bl", "br"] as const).map((c) => (
        <View
          key={c}
          style={[
            styles.corner,
            c === "tl" && { top: 2, left: 2, borderTopWidth: 2.5, borderLeftWidth: 2.5, borderTopLeftRadius: 8 },
            c === "tr" && { top: 2, right: 2, borderTopWidth: 2.5, borderRightWidth: 2.5, borderTopRightRadius: 8 },
            c === "bl" && { bottom: 2, left: 2, borderBottomWidth: 2.5, borderLeftWidth: 2.5, borderBottomLeftRadius: 8 },
            c === "br" && { bottom: 2, right: 2, borderBottomWidth: 2.5, borderRightWidth: 2.5, borderBottomRightRadius: 8 },
          ]}
        />
      ))}

      {/* scan line */}
      <Animated.View
        style={[
          styles.scanLineWrap,
          { width: inner * 0.82, transform: [{ translateY }] },
        ]}
      >
        <View style={styles.scanLineGlow} />
        <View style={styles.scanLine} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
  },
  backdropGlow: {
    position: "absolute",
    top: -140,
    right: -90,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "#3FE3A20D",
  },
  backdropGlowLime: {
    position: "absolute",
    top: -90,
    left: -120,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#C6F36D08",
  },
  ring: {
    position: "absolute",
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.primary,
    borderStyle: "dashed",
  },
  ringSolid: {
    position: "absolute",
    backgroundColor: "#3FE3A214",
    borderWidth: 1,
    borderColor: "#3FE3A240",
  },
  corner: {
    position: "absolute",
    width: 18,
    height: 18,
    borderColor: CUCUMBER_COLORS.lime,
  },
  scanLineWrap: {
    position: "absolute",
    height: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  scanLineGlow: {
    position: "absolute",
    width: "100%",
    height: 14,
    borderRadius: 7,
    backgroundColor: "#C6F36D22",
  },
  scanLine: {
    width: "100%",
    height: 2,
    borderRadius: 1,
    backgroundColor: CUCUMBER_COLORS.lime,
  },
});
