import React from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { CUCUMBER_COLORS, CUCUMBER_GRADIENTS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import { CucumberGradient } from "../components/CucumberGradient";
import { BotanicalBackdrop, BotanicalLeaf, Tendril } from "../components/CucumberLeafArt";
import { IconTile, SectionHeader } from "../components/CucumberUI";

type MenuItemProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  danger?: boolean;
  isLast?: boolean;
};

function MenuItem({ icon, title, subtitle, onPress, danger = false, isLast = false }: MenuItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.menuItem, !isLast && styles.menuDivider, pressed && styles.menuPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      <IconTile icon={icon} tone={danger ? "danger" : "mint"} size={40} iconSize={19} />

      <View style={styles.menuTextContainer}>
        <Text style={[styles.menuTitle, danger && { color: CUCUMBER_COLORS.danger }]}>{title}</Text>
        {subtitle ? <Text style={styles.menuSubtitle}>{subtitle}</Text> : null}
      </View>

      <View style={[styles.menuChevron, danger && { backgroundColor: CUCUMBER_COLORS.dangerBg }]}>
        <Ionicons
          name="chevron-forward"
          size={15}
          color={danger ? CUCUMBER_COLORS.danger : CUCUMBER_COLORS.textSecondary}
        />
      </View>
    </Pressable>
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
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <BotanicalBackdrop height={240} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Farm Profile</Text>
          <Text style={styles.subtitle}>AgriCare AI Farmer Settings</Text>
        </View>

        {/* PROFILE CARD */}
        <View style={styles.profileCard}>
          <CucumberGradient colors={CUCUMBER_GRADIENTS.hero} steps={24} />
          <View style={styles.profileGlow} />
          <BotanicalLeaf size={120} rotate={-30} opacity={0.07} style={{ right: -34, top: -40 }} />
          <BotanicalLeaf size={50} rotate={40} opacity={0.1} outline style={{ right: 70, bottom: 10 }} />
          <Tendril size={30} rotate={-20} opacity={0.25} style={{ right: 20, bottom: 30 }} />

          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <CucumberGradient colors={CUCUMBER_GRADIENTS.cta} steps={12} />
              <Text style={styles.avatarText}>M</Text>
            </View>
            <View style={styles.avatarBadge}>
              <Ionicons name="leaf" size={10} color={CUCUMBER_COLORS.onPrimary} />
            </View>
          </View>

          <View style={styles.profileDetails}>
            <Text style={styles.name}>Moazzam</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={12} color={CUCUMBER_COLORS.textSecondary} />
              <Text style={styles.location}>Bareilly, U.P., India</Text>
            </View>
            <View style={styles.activeFarmPill}>
              <View style={styles.activeDot} />
              <Text style={styles.activeFarmText}>Active Farm: Cucumber Farm</Text>
            </View>
          </View>
        </View>

        {/* FARM SETTINGS */}
        <View style={styles.section}>
          <SectionHeader title="Cucumber Farm Configuration" />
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
              isLast
            />
          </View>
        </View>

        {/* APPLICATION SETTINGS */}
        <View style={styles.section}>
          <SectionHeader title="Preferences & Support" />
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
            <MenuItem icon="log-out-outline" title="Log Out" danger onPress={handleLogout} isLast />
          </View>
        </View>

        <View style={styles.footer}>
          <Ionicons name="leaf" size={12} color={CUCUMBER_COLORS.faint} />
          <Text style={styles.footerText}>AgriCare AI • Cucumber Module</Text>
        </View>

        <View style={{ height: 40 }} />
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
    paddingTop: CUCUMBER_SPACING.md,
  },
  header: {
    marginBottom: CUCUMBER_SPACING.xl,
  },
  title: {
    fontSize: 27,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.6,
    marginBottom: 3,
  },
  subtitle: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: CUCUMBER_SPACING.lg,
    borderRadius: CUCUMBER_RADIUS.xxl,
    padding: CUCUMBER_SPACING.xl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.heroBorder,
    marginBottom: CUCUMBER_SPACING.xxl,
    overflow: "hidden",
  },
  profileGlow: {
    position: "absolute",
    top: -70,
    left: -50,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "#3FE3A214",
  },
  avatarRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    padding: 3,
    borderWidth: 1.5,
    borderColor: CUCUMBER_COLORS.primary,
  },
  avatar: {
    flex: 1,
    borderRadius: 33,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 26,
    fontWeight: "900",
    color: CUCUMBER_COLORS.onPrimary,
  },
  avatarBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: CUCUMBER_COLORS.lime,
    borderWidth: 2,
    borderColor: CUCUMBER_COLORS.hero,
    alignItems: "center",
    justifyContent: "center",
  },
  profileDetails: {
    flex: 1,
  },
  name: {
    fontSize: 21,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.4,
    marginBottom: 3,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 10,
  },
  location: {
    fontSize: 12.5,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "600",
  },
  activeFarmPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: "#03130C80",
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: CUCUMBER_COLORS.lime,
  },
  activeFarmText: {
    fontSize: 11,
    fontWeight: "800",
    color: CUCUMBER_COLORS.primary,
  },
  section: {
    marginBottom: CUCUMBER_SPACING.xxl,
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
    gap: CUCUMBER_SPACING.md,
    paddingVertical: CUCUMBER_SPACING.md + 2,
    paddingHorizontal: CUCUMBER_SPACING.lg,
  },
  menuDivider: {
    borderBottomWidth: 1,
    borderBottomColor: CUCUMBER_COLORS.borderSoft,
  },
  menuPressed: {
    backgroundColor: CUCUMBER_COLORS.cardHover,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14.5,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  menuSubtitle: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    marginTop: 2,
  },
  menuChevron: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  footerText: {
    fontSize: 11.5,
    color: CUCUMBER_COLORS.faint,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
});
