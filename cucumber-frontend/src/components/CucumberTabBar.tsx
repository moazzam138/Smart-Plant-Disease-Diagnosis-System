import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { CUCUMBER_COLORS, CUCUMBER_GRADIENTS } from "../theme/colors";
import { CucumberGradient } from "./CucumberGradient";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

const ICONS: Record<string, { active: IconName; inactive: IconName }> = {
  Home: { active: "home", inactive: "home-outline" },
  History: { active: "time", inactive: "time-outline" },
  Scan: { active: "scan", inactive: "scan-outline" },
  Insights: { active: "analytics", inactive: "analytics-outline" },
  Profile: { active: "person", inactive: "person-outline" },
};

/**
 * Cucumber-only bottom navigation. Rendered by BottomTabNavigator only while
 * the Cucumber crop is active; the Tomato module keeps the default tab bar.
 * Uses the standard React Navigation tabPress/navigate contract so routes and
 * behaviour are unchanged.
 */
export default function CucumberTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  // Keep clear of Android gesture / 3-button system navigation.
  const bottomPad = Math.max(insets.bottom, Platform.OS === "android" ? 10 : 8);

  return (
    <View style={[styles.wrap, { paddingBottom: bottomPad }]}>
      <View style={styles.topHairline} />
      <View style={styles.row}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          const label =
            typeof options.tabBarLabel === "string"
              ? options.tabBarLabel
              : options.title ?? route.name;
          const icons = ICONS[route.name] ?? { active: "ellipse", inactive: "ellipse-outline" };
          const isScan = route.name === "Scan";

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({ type: "tabLongPress", target: route.key });
          };

          if (isScan) {
            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                onLongPress={onLongPress}
                style={styles.tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                accessibilityLabel={options.tabBarAccessibilityLabel ?? "Scan cucumber leaf"}
                testID={options.tabBarButtonTestID}
              >
                <View style={[styles.scanOuter, isFocused && styles.scanOuterActive]}>
                  <View style={styles.scanInner}>
                    <CucumberGradient colors={CUCUMBER_GRADIENTS.cta} steps={14} />
                    <Ionicons name="scan" size={24} color={CUCUMBER_COLORS.onPrimary} />
                  </View>
                </View>
                <Text style={[styles.label, styles.scanLabel, isFocused && styles.labelActive]}>{label}</Text>
              </Pressable>
            );
          }

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLongPress={onLongPress}
              style={styles.tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              testID={options.tabBarButtonTestID}
            >
              <View style={[styles.iconPill, isFocused && styles.iconPillActive]}>
                <Ionicons
                  name={isFocused ? icons.active : icons.inactive}
                  size={21}
                  color={isFocused ? CUCUMBER_COLORS.primary : CUCUMBER_COLORS.muted}
                />
              </View>
              <Text style={[styles.label, isFocused && styles.labelActive]} numberOfLines={1}>
                {label}
              </Text>
              <View style={[styles.activeDot, !isFocused && { opacity: 0 }]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#07130F",
    borderTopWidth: 1,
    borderTopColor: CUCUMBER_COLORS.border,
    paddingTop: 6,
  },
  topHairline: {
    position: "absolute",
    top: -1,
    left: "30%",
    right: "30%",
    height: 1,
    backgroundColor: "#3FE3A255",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    paddingHorizontal: 6,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    minHeight: 54,
  },
  iconPill: {
    width: 46,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  iconPillActive: {
    backgroundColor: "#3FE3A21A",
    borderWidth: 1,
    borderColor: "#3FE3A233",
  },
  label: {
    marginTop: 3,
    fontSize: 10.5,
    fontWeight: "600",
    color: CUCUMBER_COLORS.muted,
    letterSpacing: 0.2,
  },
  labelActive: {
    color: CUCUMBER_COLORS.primary,
    fontWeight: "800",
  },
  activeDot: {
    marginTop: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: CUCUMBER_COLORS.lime,
  },
  scanOuter: {
    marginTop: -24,
    width: 60,
    height: 60,
    borderRadius: 22,
    padding: 4,
    backgroundColor: "#07130F",
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  scanOuterActive: {
    borderColor: CUCUMBER_COLORS.lime,
  },
  scanInner: {
    width: "100%",
    height: "100%",
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: CUCUMBER_COLORS.primary,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  scanLabel: {
    marginBottom: 7,
  },
});
