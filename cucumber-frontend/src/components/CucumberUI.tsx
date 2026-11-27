import React, { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  CUCUMBER_COLORS,
  CUCUMBER_GRADIENTS,
  CUCUMBER_RADIUS,
  CUCUMBER_SPACING,
  CUCUMBER_TONES,
  CucumberTone,
} from "../theme/colors";
import { CucumberGradient } from "./CucumberGradient";
import { BotanicalLeaf } from "./CucumberLeafArt";

export type CucumberIconName = React.ComponentProps<typeof Ionicons>["name"];

/* ------------------------------- PulseDot -------------------------------- */

export function PulseDot({ color = CUCUMBER_COLORS.primary, size = 6 }: { color?: string; size?: number }) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, {
        toValue: 1,
        duration: 1600,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 2.8] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] });

  return (
    <View style={{ width: size * 2, height: size * 2, alignItems: "center", justifyContent: "center" }}>
      <Animated.View
        style={{
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity,
          transform: [{ scale }],
        }}
      />
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />
    </View>
  );
}

/* ---------------------------- ScalePressable ----------------------------- */

export function ScalePressable({
  children,
  onPress,
  style,
  containerStyle,
  scaleTo = 0.97,
  disabled,
  accessibilityLabel,
  hitSlop,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
  disabled?: boolean;
  accessibilityLabel?: string;
  hitSlop?: number;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const animateTo = (toValue: number) =>
    Animated.spring(scale, { toValue, speed: 40, bounciness: 0, useNativeDriver: true }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateTo(scaleTo)}
      onPressOut={() => animateTo(1)}
      disabled={disabled}
      style={containerStyle}
      hitSlop={hitSlop}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/* ------------------------------ ScreenHeader ----------------------------- */

export function ScreenHeader({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.screenHeader}>
      {onBack ? (
        <ScalePressable onPress={onBack} style={styles.iconButton} scaleTo={0.9} accessibilityLabel="Go back" hitSlop={8}>
          <Ionicons name="chevron-back" size={20} color={CUCUMBER_COLORS.text} />
        </ScalePressable>
      ) : (
        <View style={{ width: 40 }} />
      )}
      <Text style={styles.screenHeaderTitle} numberOfLines={1}>
        {title}
      </Text>
      {right ?? <View style={{ width: 40 }} />}
    </View>
  );
}

/* -------------------------------- Chips ---------------------------------- */

export function CropBadge({
  label,
  icon = "leaf",
  tone = "mint",
  style,
}: {
  label: string;
  icon?: CucumberIconName;
  tone?: CucumberTone;
  style?: StyleProp<ViewStyle>;
}) {
  const t = CUCUMBER_TONES[tone];
  return (
    <View style={[styles.cropBadge, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      <Ionicons name={icon} size={12} color={t.fg} />
      <Text style={[styles.cropBadgeText, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

export function StatusChip({
  label,
  tone = "mint",
  dot = false,
  pulse = false,
  style,
  textStyle,
}: {
  label: string;
  tone?: CucumberTone;
  dot?: boolean;
  pulse?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  const t = CUCUMBER_TONES[tone];
  return (
    <View style={[styles.statusChip, { backgroundColor: t.bg, borderColor: t.border }, style]}>
      {pulse ? (
        <PulseDot color={t.fg} size={5} />
      ) : dot ? (
        <View style={[styles.chipDot, { backgroundColor: t.fg }]} />
      ) : null}
      <Text style={[styles.statusChipText, { color: t.fg }, textStyle]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/* ------------------------------- IconTile -------------------------------- */

export function IconTile({
  icon,
  tone = "mint",
  size = 40,
  iconSize,
  style,
}: {
  icon: CucumberIconName;
  tone?: CucumberTone;
  size?: number;
  iconSize?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const t = CUCUMBER_TONES[tone];
  return (
    <View
      style={[
        styles.iconTile,
        {
          width: size,
          height: size,
          borderRadius: size * 0.34,
          backgroundColor: t.bg,
          borderColor: t.border,
        },
        style,
      ]}
    >
      <Ionicons name={icon} size={iconSize ?? Math.round(size * 0.46)} color={t.fg} />
    </View>
  );
}

/* -------------------------------- Cards ---------------------------------- */

export function GlassCard({
  children,
  style,
  accent,
  leaf = false,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Optional tone for a top accent hairline. */
  accent?: CucumberTone;
  /** Adds a faint leaf watermark in the corner. */
  leaf?: boolean;
}) {
  return (
    <View style={[styles.glassCard, style]}>
      <CucumberGradient colors={CUCUMBER_GRADIENTS.card} steps={12} />
      {accent ? <View style={[styles.cardAccent, { backgroundColor: CUCUMBER_TONES[accent].fg }]} /> : null}
      {leaf ? <BotanicalLeaf size={84} rotate={-28} opacity={0.05} style={{ right: -24, bottom: -26 }} /> : null}
      {children}
    </View>
  );
}

export function SectionHeader({
  title,
  icon,
  tone = "mint",
  right,
}: {
  title: string;
  icon?: CucumberIconName;
  tone?: CucumberTone;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderLeft}>
        {icon ? (
          <IconTile icon={icon} tone={tone} size={30} iconSize={15} />
        ) : (
          <View style={styles.sectionBar} />
        )}
        <Text style={styles.sectionTitle} numberOfLines={2}>
          {title}
        </Text>
      </View>
      {right}
    </View>
  );
}

/* ------------------------------- Buttons --------------------------------- */

export function PrimaryButton({
  label,
  onPress,
  icon,
  trailingIcon = "arrow-forward",
  loading = false,
  disabled = false,
  accessibilityLabel,
  style,
}: {
  label: string;
  onPress?: () => void;
  icon?: CucumberIconName;
  trailingIcon?: CucumberIconName | null;
  loading?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <ScalePressable
      onPress={onPress}
      disabled={disabled || loading}
      scaleTo={0.98}
      accessibilityLabel={accessibilityLabel ?? label}
      containerStyle={style}
      style={[styles.primaryButton, (disabled || loading) && { opacity: 0.7 }]}
    >
      <CucumberGradient colors={CUCUMBER_GRADIENTS.cta} direction="horizontal" steps={20} />
      <View style={styles.primaryShine} />
      <View style={styles.primaryIconLeft}>
        {loading ? (
          <ActivityIndicator size="small" color={CUCUMBER_COLORS.onPrimary} />
        ) : icon ? (
          <Ionicons name={icon} size={18} color={CUCUMBER_COLORS.onPrimary} />
        ) : null}
      </View>
      <Text style={styles.primaryButtonText} numberOfLines={1}>
        {label}
      </Text>
      {trailingIcon ? (
        <View style={styles.primaryIconRight}>
          <Ionicons name={trailingIcon} size={17} color={CUCUMBER_COLORS.lime} />
        </View>
      ) : (
        <View style={{ width: 8 }} />
      )}
    </ScalePressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  icon,
  disabled = false,
  loading = false,
  tone = "mint",
  style,
}: {
  label: string;
  onPress?: () => void;
  icon?: CucumberIconName;
  disabled?: boolean;
  loading?: boolean;
  tone?: CucumberTone;
  style?: StyleProp<ViewStyle>;
}) {
  const t = CUCUMBER_TONES[tone];
  return (
    <ScalePressable
      onPress={onPress}
      disabled={disabled || loading}
      scaleTo={0.98}
      accessibilityLabel={label}
      containerStyle={style}
      style={[styles.secondaryButton, { borderColor: t.border }]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={t.fg} />
      ) : icon ? (
        <Ionicons name={icon} size={19} color={t.fg} />
      ) : null}
      <Text style={[styles.secondaryButtonText, { color: t.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </ScalePressable>
  );
}

export function GhostButton({
  label,
  onPress,
  icon,
}: {
  label: string;
  onPress?: () => void;
  icon?: CucumberIconName;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.ghostButton, pressed && { opacity: 0.6 }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {icon ? <Ionicons name={icon} size={18} color={CUCUMBER_COLORS.textSecondary} /> : null}
      <Text style={styles.ghostButtonText}>{label}</Text>
    </Pressable>
  );
}

/* ------------------------------ EmptyState ------------------------------- */

export function EmptyState({
  icon = "leaf-outline",
  title,
  subtitle,
  children,
  style,
}: {
  icon?: CucumberIconName;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.emptyState, style]}>
      <View style={styles.emptyHalo}>
        <View style={styles.emptyHaloInner}>
          <Ionicons name={icon} size={30} color={CUCUMBER_COLORS.primary} />
        </View>
        <BotanicalLeaf size={22} rotate={10} opacity={0.5} color={CUCUMBER_COLORS.lime} style={{ top: 2, right: 4 }} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySubtitle}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

/* ------------------------------ BulletRow -------------------------------- */

export function BulletRow({ text, tone = "mint" }: { text: string; tone?: CucumberTone }) {
  return (
    <View style={styles.bulletRow}>
      <View style={[styles.bulletDot, { backgroundColor: CUCUMBER_TONES[tone].fg }]} />
      <Text style={styles.bulletText}>{text}</Text>
    </View>
  );
}

/* -------------------------------- Styles --------------------------------- */

const styles = StyleSheet.create({
  screenHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.lg,
  },
  screenHeaderTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    letterSpacing: 0.2,
    marginHorizontal: CUCUMBER_SPACING.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cropBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
    borderWidth: 1,
  },
  cropBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: CUCUMBER_RADIUS.full,
    borderWidth: 1,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusChipText: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  iconTile: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  glassCard: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    padding: CUCUMBER_SPACING.lg,
    overflow: "hidden",
  },
  cardAccent: {
    position: "absolute",
    top: 0,
    left: 24,
    right: 24,
    height: 2,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
    opacity: 0.85,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.md,
  },
  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
  },
  sectionBar: {
    width: 4,
    height: 18,
    borderRadius: 2,
    backgroundColor: CUCUMBER_COLORS.lime,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 10,
    minHeight: 56,
    overflow: "hidden",
    backgroundColor: CUCUMBER_COLORS.primary,
    shadowColor: CUCUMBER_COLORS.primary,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  primaryShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "45%",
    backgroundColor: "#FFFFFF14",
  },
  primaryIconLeft: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#03130C1F",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    flex: 1,
    textAlign: "center",
    fontSize: 15.5,
    fontWeight: "900",
    color: CUCUMBER_COLORS.onPrimary,
    letterSpacing: 0.2,
    marginHorizontal: 6,
  },
  primaryIconRight: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: CUCUMBER_COLORS.onPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 54,
    paddingHorizontal: 14,
    borderRadius: CUCUMBER_RADIUS.lg,
    borderWidth: 1,
    backgroundColor: CUCUMBER_COLORS.cardAlt,
  },
  secondaryButtonText: {
    fontSize: 14.5,
    fontWeight: "800",
  },
  ghostButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  ghostButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: CUCUMBER_COLORS.textSecondary,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: CUCUMBER_SPACING.xxl,
    paddingHorizontal: CUCUMBER_SPACING.xl,
    borderRadius: CUCUMBER_RADIUS.xl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: CUCUMBER_COLORS.borderStrong,
    backgroundColor: CUCUMBER_COLORS.card,
    gap: 8,
  },
  emptyHalo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: "#3FE3A20F",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  emptyHaloInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: CUCUMBER_COLORS.primaryDark,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 12.5,
    color: CUCUMBER_COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 18,
    maxWidth: 280,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  bulletDot: {
    width: 7,
    height: 7,
    borderRadius: 2,
    marginTop: 6,
    transform: [{ rotate: "45deg" }],
  },
  bulletText: {
    flex: 1,
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 19,
  },
});
