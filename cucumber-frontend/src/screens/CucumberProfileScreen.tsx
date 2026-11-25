import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";

type MenuItemProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  danger?: boolean;
};

function MenuItem({
  icon,
  title,
  subtitle,
  onPress,
  danger = false,
}: MenuItemProps) {
  return (
    <TouchableOpacity
      style={styles.menuItem}
      activeOpacity={0.7}
      onPress={onPress}
    >
      <View
        style={[
          styles.menuIcon,
          danger && styles.dangerIcon,
        ]}
      >
        <Ionicons
          name={icon}
          size={19}
          color={danger ? CUCUMBER_COLORS.danger : CUCUMBER_COLORS.primary}
        />
      </View>

      <View style={styles.menuTextContainer}>
        <Text
          style={[
            styles.menuTitle,
            danger && { color: CUCUMBER_COLORS.danger },
          ]}
        >
          {title}
        </Text>

        {subtitle ? (
          <Text style={styles.menuSubtitle}>{subtitle}</Text>
        ) : null}
      </View>

      <Ionicons
        name="chevron-forward"
        size={18}
        color={CUCUMBER_COLORS.textSecondary}
      />
    </TouchableOpacity>
  );
}

export default function CucumberProfileScreen() {
  const handleAction = (name: string) => {
    Alert.alert(name, `${name} settings updated for Cucumber Farm.`);
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to log out of AgriCare AI?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive" },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Farm Profile</Text>
          <Text style={styles.subtitle}>AgriCare AI Farmer Settings</Text>
        </View>

        {/* PROFILE CARD */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>M</Text>
          </View>

          <View style={styles.profileDetails}>
            <Text style={styles.name}>Moazzam</Text>
            <Text style={styles.location}>Bareilly, U.P., India</Text>
            <View style={styles.activeFarmPill}>
              <Ionicons name="leaf" size={12} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.activeFarmText}>Active Farm: Cucumber Farm</Text>
            </View>
          </View>
        </View>

        {/* FARM SETTINGS */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Cucumber Farm Configuration</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              icon="grid-outline"
              title="Cucumber Bed Plot Size"
              subtitle="2.5 Acres • Trellis Setup"
              onPress={() => handleAction("Plot Setup")}
            />
            <MenuItem
              icon="water-outline"
              title="Irrigation Method"
              subtitle="Drip lines (Soil Level)"
              onPress={() => handleAction("Irrigation Settings")}
            />
            <MenuItem
              icon="notifications-outline"
              title="Mildew Humidity Alerts"
              subtitle="Enabled (>80% RH threshold)"
              onPress={() => handleAction("Disease Alerts")}
            />
          </View>
        </View>

        {/* APPLICATION SETTINGS */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Preferences & Support</Text>
          <View style={styles.menuGroup}>
            <MenuItem
              icon="cloud-download-outline"
              title="Export Cucumber Scan Records"
              subtitle="CSV / PDF Report"
              onPress={() => handleAction("Export Scan History")}
            />
            <MenuItem
              icon="help-circle-outline"
              title="Agronomist Helpdesk"
              subtitle="Chat with crop advisory team"
              onPress={() => handleAction("Agronomist Helpdesk")}
            />
            <MenuItem
              icon="log-out-outline"
              title="Log Out"
              danger
              onPress={handleLogout}
            />
          </View>
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CUCUMBER_COLORS.background,
  },
  container: {
    paddingHorizontal: CUCUMBER_SPACING.xl,
    paddingTop: CUCUMBER_SPACING.sm,
  },
  header: {
    marginBottom: CUCUMBER_SPACING.lg,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    marginTop: 2,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    marginBottom: CUCUMBER_SPACING.xl,
    gap: CUCUMBER_SPACING.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: CUCUMBER_COLORS.primaryDark,
    borderWidth: 2,
    borderColor: CUCUMBER_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 24,
    fontWeight: "900",
    color: CUCUMBER_COLORS.primary,
  },
  profileDetails: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    marginBottom: 2,
  },
  location: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    marginBottom: 6,
  },
  activeFarmPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: `${CUCUMBER_COLORS.primary}18`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: CUCUMBER_RADIUS.full,
    alignSelf: "flex-start",
  },
  activeFarmText: {
    fontSize: 11,
    fontWeight: "700",
    color: CUCUMBER_COLORS.primary,
  },
  section: {
    marginBottom: CUCUMBER_SPACING.xl,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: "700",
    color: CUCUMBER_COLORS.muted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
  },
  menuGroup: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: CUCUMBER_COLORS.border,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: CUCUMBER_RADIUS.md,
    backgroundColor: `${CUCUMBER_COLORS.primary}18`,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  dangerIcon: {
    backgroundColor: `${CUCUMBER_COLORS.danger}18`,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
    marginBottom: 2,
  },
  menuSubtitle: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
  },
});
