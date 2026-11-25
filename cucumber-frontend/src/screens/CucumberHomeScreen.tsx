import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
  Easing,
  useWindowDimensions,
  StyleProp,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import { getCucumberPredictions, getCucumberStats } from "../services/cucumberHistoryService";
import type { CucumberOverviewStats, SavedCucumberPrediction } from "../types/cucumber";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
type Tone = "positive" | "warning" | "danger";

const TONES: Record<Tone, { fg: string; bg: string; border: string }> = {
  positive: { fg: CUCUMBER_COLORS.primary, bg: "#10372C", border: "#1D6048" },
  warning: { fg: CUCUMBER_COLORS.warning, bg: "#34291A", border: "#5A4424" },
  danger: { fg: CUCUMBER_COLORS.danger, bg: "#341E21", border: "#5C2F34" },
};

function PulseDot({ color, size = 6 }: { color: string; size?: number }) {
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

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.6],
  });
  const opacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0],
  });

  return (
    <View
      style={{
        width: size * 2,
        height: size * 2,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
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
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
    </View>
  );
}

function ScalePressable({
  children,
  onPress,
  style,
  containerStyle,
  scaleTo = 0.97,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  scaleTo?: number;
  accessibilityLabel?: string;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (toValue: number) =>
    Animated.spring(scale, {
      toValue,
      speed: 40,
      bounciness: 0,
      useNativeDriver: true,
    }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => animateTo(scaleTo)}
      onPressOut={() => animateTo(1)}
      style={containerStyle}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

function ViewfinderCorners({ inset = 0 }: { inset?: number }) {
  return (
    <>
      <View style={[styles.corner, styles.cornerTL, { top: inset, left: inset }]} />
      <View style={[styles.corner, styles.cornerTR, { top: inset, right: inset }]} />
      <View style={[styles.corner, styles.cornerBL, { bottom: inset, left: inset }]} />
      <View style={[styles.corner, styles.cornerBR, { bottom: inset, right: inset }]} />
    </>
  );
}

interface CucumberHomeScreenProps {
  cropSelectorComponent?: React.ReactNode;
  onScanPress?: () => void;
}

export default function CucumberHomeScreen({
  cropSelectorComponent,
  onScanPress,
}: CucumberHomeScreenProps) {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const cardWidth = (width - CUCUMBER_SPACING.xl * 2 - CUCUMBER_SPACING.md) / 2;

  const [stats, setStats] = useState<CucumberOverviewStats>({
    totalScans: 28,
    diseasesDetected: 4,
    healthyPlantsCount: 24,
    healthyPercentage: 86,
    activeAlerts: 1,
  });
  const [recentScans, setRecentScans] = useState<SavedCucumberPrediction[]>([]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const s = await getCucumberStats();
        const sc = await getCucumberPredictions();
        if (isMounted) {
          setStats(s);
          setRecentScans(sc.slice(0, 3));
        }
      } catch (err) {
        console.warn("Failed to load cucumber stats:", err);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleScan = () => {
    if (onScanPress) {
      onScanPress();
    } else {
      navigation.navigate("Scan");
    }
  };

  const handleOpenHistory = () => {
    navigation.navigate("History");
  };

  const handleOpenInsights = () => {
    navigation.navigate("Insights");
  };

  const handleOpenProfile = () => {
    navigation.navigate("Profile");
  };

  const handleScanDetails = (scan: SavedCucumberPrediction) => {
    navigation.navigate("Result", {
      imageUri: scan.imageUri ?? undefined,
      disease: scan.disease,
      confidence: scan.confidence,
      severity: scan.severity,
      model: scan.model,
      source: scan.source,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ================= HEADER ================= */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.logo}>
              <Ionicons name="leaf" size={22} color={CUCUMBER_COLORS.primary} />
              <View style={styles.logoBadge}>
                <Ionicons name="sparkles" size={8} color={CUCUMBER_COLORS.onPrimary} />
              </View>
            </View>

            <View style={styles.headerTextWrap}>
              <Text style={styles.appName} numberOfLines={1}>
                AgriCare AI
              </Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                Cucumber Health Monitor
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <View style={styles.statusPill}>
              <PulseDot color={CUCUMBER_COLORS.primary} size={6} />
              <Text style={styles.statusText}>Farm Ready</Text>
            </View>

            <ScalePressable
              onPress={handleOpenProfile}
              style={styles.profileCircle}
              scaleTo={0.92}
              accessibilityLabel="Open profile"
            >
              <Text style={styles.profileLetter}>M</Text>
            </ScalePressable>
          </View>
        </View>

        {/* ================= WELCOME & CROP SELECTOR ================= */}
        <View style={styles.welcome}>
          <View style={styles.welcomeLeft}>
            <Text style={styles.greeting}>Good Morning 👋</Text>
            <Text style={styles.farmerName} numberOfLines={1}>
              Moazzam
            </Text>

            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={13} color={CUCUMBER_COLORS.muted} />
              <Text style={styles.locationText} numberOfLines={1}>
                Bareilly, U.P., India
              </Text>
            </View>
          </View>

          {/* CROP SELECTOR DROPDOWN */}
          <View style={styles.selectorWrapper}>
            {cropSelectorComponent}
          </View>
        </View>

        {/* ================= CUCUMBER SCAN HERO ================= */}
        <View style={styles.heroShadow}>
          <View style={styles.heroCard}>
            <View style={styles.heroGlowLarge} />
            <View style={styles.heroGlowSmall} />

            <View style={styles.heroTop}>
              <View style={styles.heroTextArea}>
                <View style={styles.heroEyebrow}>
                  <Ionicons name="sparkles" size={11} color={CUCUMBER_COLORS.primary} />
                  <Text style={styles.heroEyebrowText}>Cucumber AI Scan</Text>
                </View>

                <Text style={styles.heroTitle}>Is your cucumber plant healthy?</Text>

                <Text style={styles.heroDescription}>
                  Capture or upload a cucumber leaf photo. AI detects powdery mildew, downy mildew, and gives actionable guidance.
                </Text>
              </View>

              <View style={styles.viewfinder}>
                <ViewfinderCorners />
                {/* Cucumber leaf icon */}
                <Ionicons name="leaf" size={28} color={CUCUMBER_COLORS.primary} />
              </View>
            </View>

            <ScalePressable
              onPress={handleScan}
              style={styles.scanButton}
              containerStyle={styles.scanButtonContainer}
              scaleTo={0.98}
              accessibilityLabel="Scan cucumber leaf"
            >
              <View style={styles.scanButtonIconLeft}>
                <Ionicons name="scan" size={18} color={CUCUMBER_COLORS.onPrimary} />
              </View>

              <Text style={styles.scanButtonText}>Scan Cucumber Leaf</Text>

              <View style={styles.scanButtonIconRight}>
                <Ionicons name="arrow-forward" size={18} color={CUCUMBER_COLORS.primary} />
              </View>
            </ScalePressable>

            <View style={styles.trustRow}>
              <View style={styles.trustItem}>
                <Ionicons name="flash" size={13} color={CUCUMBER_COLORS.primary} />
                <Text style={styles.trustText}>Instant Analysis</Text>
              </View>

              <View style={styles.trustDivider} />

              <View style={styles.trustItem}>
                <Ionicons name="shield-checkmark" size={13} color={CUCUMBER_COLORS.primary} />
                <Text style={styles.trustText}>6 Diseases Covered</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ================= AI MONITORING STATUS ================= */}
        <View style={styles.aiStatus}>
          <View style={styles.aiStatusIcon}>
            <Ionicons name="sparkles-outline" size={18} color={CUCUMBER_COLORS.primary} />
          </View>

          <View style={styles.aiStatusContent}>
            <Text style={styles.aiStatusTitle}>Cucumber Crop Monitoring Active</Text>
            <Text style={styles.aiStatusText} numberOfLines={1}>
              Your cucumber vine beds are monitored for mildew risk.
            </Text>
          </View>

          <View style={styles.liveBadge}>
            <PulseDot color={CUCUMBER_COLORS.primary} size={5} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {/* ================= FARM OVERVIEW ================= */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Cucumber Farm Overview</Text>
            <View style={styles.periodChip}>
              <Ionicons name="calendar-outline" size={11} color={CUCUMBER_COLORS.muted} />
              <Text style={styles.periodChipText}>This month</Text>
            </View>
          </View>

          <View style={styles.grid}>
            {/* Total Scans */}
            <View style={[styles.statCard, { width: cardWidth, borderColor: `${TONES.positive.fg}2E` }]}>
              <View style={styles.statTop}>
                <View style={[styles.statIcon, { backgroundColor: TONES.positive.bg }]}>
                  <Ionicons name="scan-outline" size={18} color={TONES.positive.fg} />
                </View>
                <View style={[styles.statBadge, { backgroundColor: `${TONES.positive.fg}18` }]}>
                  <Text style={[styles.statBadgeText, { color: TONES.positive.fg }]}>+8 new</Text>
                </View>
              </View>
              <Text style={styles.statValue}>{stats.totalScans}</Text>
              <Text style={styles.statLabel}>Total Scans</Text>
            </View>

            {/* Diseases Detected */}
            <View style={[styles.statCard, { width: cardWidth, borderColor: `${TONES.warning.fg}2E` }]}>
              <View style={styles.statTop}>
                <View style={[styles.statIcon, { backgroundColor: TONES.warning.bg }]}>
                  <Ionicons name="warning-outline" size={18} color={TONES.warning.fg} />
                </View>
                <View style={[styles.statBadge, { backgroundColor: `${TONES.warning.fg}18` }]}>
                  <Text style={[styles.statBadgeText, { color: TONES.warning.fg }]}>Mildew Alert</Text>
                </View>
              </View>
              <Text style={styles.statValue}>{stats.diseasesDetected}</Text>
              <Text style={styles.statLabel}>Diseases Detected</Text>
            </View>

            {/* Healthy Plants */}
            <View style={[styles.statCard, { width: cardWidth, borderColor: `${TONES.positive.fg}2E` }]}>
              <View style={styles.statTop}>
                <View style={[styles.statIcon, { backgroundColor: TONES.positive.bg }]}>
                  <Ionicons name="heart-outline" size={18} color={TONES.positive.fg} />
                </View>
                <View style={[styles.statBadge, { backgroundColor: `${TONES.positive.fg}18` }]}>
                  <Text style={[styles.statBadgeText, { color: TONES.positive.fg }]}>Optimal</Text>
                </View>
              </View>
              <Text style={styles.statValue}>{stats.healthyPercentage}%</Text>
              <Text style={styles.statLabel}>Healthy Plants</Text>
            </View>

            {/* Active Alerts */}
            <View style={[styles.statCard, { width: cardWidth, borderColor: `${TONES.danger.fg}2E` }]}>
              <View style={styles.statTop}>
                <View style={[styles.statIcon, { backgroundColor: TONES.danger.bg }]}>
                  <Ionicons name="notifications-outline" size={18} color={TONES.danger.fg} />
                </View>
                <View style={[styles.statBadge, { backgroundColor: `${TONES.danger.fg}18` }]}>
                  <Text style={[styles.statBadgeText, { color: TONES.danger.fg }]}>Attention</Text>
                </View>
              </View>
              <Text style={styles.statValue}>{stats.activeAlerts}</Text>
              <Text style={styles.statLabel}>Active Alerts</Text>
            </View>
          </View>
        </View>

        {/* ================= RECENT SCAN HISTORY ================= */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Cucumber Scans</Text>
            <Pressable onPress={handleOpenHistory} hitSlop={10} style={styles.sectionAction}>
              <Text style={styles.sectionActionText}>See all</Text>
              <Ionicons name="chevron-forward" size={14} color={CUCUMBER_COLORS.primary} />
            </Pressable>
          </View>

          {recentScans.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="leaf-outline" size={32} color={CUCUMBER_COLORS.muted} />
              <Text style={styles.emptyTitle}>No cucumber scans yet</Text>
              <Text style={styles.emptySubtitle}>Tap the scan button above to analyze your first cucumber leaf.</Text>
            </View>
          ) : (
            recentScans.map((scan: SavedCucumberPrediction) => {
              const isHealthy = scan.isHealthy || scan.disease.toLowerCase().includes("healthy");
              const tone = isHealthy ? TONES.positive : scan.severity === "Severe" ? TONES.danger : TONES.warning;

              return (
                <Pressable
                  key={scan.id}
                  onPress={() => handleScanDetails(scan)}
                  style={styles.historyCard}
                >
                  <View style={[styles.historyIcon, { backgroundColor: tone.bg }]}>
                    <Ionicons
                      name={isHealthy ? "checkmark-circle-outline" : "alert-circle-outline"}
                      size={20}
                      color={tone.fg}
                    />
                  </View>

                  <View style={styles.historyContent}>
                    <Text style={styles.historyTitle}>{scan.disease}</Text>
                    <Text style={styles.historyTime}>
                      {new Date(scan.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>

                  <View style={styles.historyRight}>
                    <Text style={[styles.historyConfidence, { color: tone.fg }]}>
                      {scan.confidence}%
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color={CUCUMBER_COLORS.muted} />
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        {/* ================= CUCUMBER LIBRARY TOOLS ================= */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Cucumber Tools & Guides</Text>
          </View>

          <View style={styles.toolsRow}>
            <Pressable onPress={handleOpenInsights} style={styles.toolCard}>
              <View style={styles.toolIcon}>
                <Ionicons name="book-outline" size={20} color={CUCUMBER_COLORS.primary} />
              </View>
              <Text style={styles.toolTitle}>Cucumber Library</Text>
              <Text style={styles.toolSubtitle}>6 major diseases & remedies</Text>
            </Pressable>

            <Pressable onPress={handleOpenInsights} style={styles.toolCard}>
              <View style={styles.toolIcon}>
                <Ionicons name="analytics-outline" size={20} color={CUCUMBER_COLORS.primary} />
              </View>
              <Text style={styles.toolTitle}>Mildew Risk Forecast</Text>
              <Text style={styles.toolSubtitle}>Humidity & moisture intel</Text>
            </Pressable>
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
  scrollContent: {
    paddingHorizontal: CUCUMBER_SPACING.xl,
    paddingTop: CUCUMBER_SPACING.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.lg,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: CUCUMBER_SPACING.md,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: CUCUMBER_RADIUS.md,
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  logoBadge: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: CUCUMBER_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: {
    gap: 2,
  },
  appName: {
    fontSize: 19,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "500",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: CUCUMBER_SPACING.sm,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: CUCUMBER_COLORS.primary,
  },
  profileCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: CUCUMBER_COLORS.primaryDark,
    borderWidth: 1.5,
    borderColor: CUCUMBER_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  profileLetter: {
    color: CUCUMBER_COLORS.primary,
    fontWeight: "800",
    fontSize: 15,
  },
  welcome: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.xl,
  },
  welcomeLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "500",
  },
  farmerName: {
    fontSize: 26,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    marginVertical: 2,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  locationText: {
    fontSize: 12,
    color: CUCUMBER_COLORS.muted,
  },
  selectorWrapper: {
    marginLeft: CUCUMBER_SPACING.md,
  },
  heroShadow: {
    marginBottom: CUCUMBER_SPACING.lg,
  },
  heroCard: {
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    borderRadius: CUCUMBER_RADIUS.xl,
    padding: CUCUMBER_SPACING.xl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    overflow: "hidden",
  },
  heroGlowLarge: {
    position: "absolute",
    top: -80,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: `${CUCUMBER_COLORS.primary}12`,
  },
  heroGlowSmall: {
    position: "absolute",
    bottom: -60,
    left: -60,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: `${CUCUMBER_COLORS.primary}08`,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: CUCUMBER_SPACING.lg,
  },
  heroTextArea: {
    flex: 1,
    paddingRight: CUCUMBER_SPACING.md,
  },
  heroEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: CUCUMBER_RADIUS.sm,
    backgroundColor: `${CUCUMBER_COLORS.primary}1A`,
    marginBottom: 8,
  },
  heroEyebrowText: {
    fontSize: 11,
    fontWeight: "700",
    color: CUCUMBER_COLORS.primary,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    lineHeight: 26,
    marginBottom: 6,
  },
  heroDescription: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
  },
  viewfinder: {
    width: 76,
    height: 76,
    borderRadius: CUCUMBER_RADIUS.md,
    backgroundColor: `${CUCUMBER_COLORS.primaryDark}60`,
    alignItems: "center",
    justifyContent: "center",
  },
  corner: {
    position: "absolute",
    width: 14,
    height: 14,
    borderColor: CUCUMBER_COLORS.primary,
  },
  cornerTL: { top: 6, left: 6, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 4 },
  cornerTR: { top: 6, right: 6, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 4 },
  cornerBL: { bottom: 6, left: 6, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 4 },
  cornerBR: { bottom: 6, right: 6, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 4 },
  scanButtonContainer: {
    marginTop: 4,
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: CUCUMBER_COLORS.primary,
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  scanButtonIconLeft: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${CUCUMBER_COLORS.onPrimary}18`,
    alignItems: "center",
    justifyContent: "center",
  },
  scanButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: CUCUMBER_COLORS.onPrimary,
  },
  scanButtonIconRight: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: CUCUMBER_COLORS.onPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    marginTop: CUCUMBER_SPACING.md,
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  trustText: {
    fontSize: 12,
    fontWeight: "600",
    color: CUCUMBER_COLORS.textSecondary,
  },
  trustDivider: {
    width: 1,
    height: 12,
    backgroundColor: CUCUMBER_COLORS.border,
  },
  aiStatus: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    marginBottom: CUCUMBER_SPACING.xl,
    gap: CUCUMBER_SPACING.md,
  },
  aiStatusIcon: {
    width: 38,
    height: 38,
    borderRadius: CUCUMBER_RADIUS.md,
    backgroundColor: `${CUCUMBER_COLORS.primary}18`,
    alignItems: "center",
    justifyContent: "center",
  },
  aiStatusContent: {
    flex: 1,
  },
  aiStatusTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
    marginBottom: 2,
  },
  aiStatusText: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: `${CUCUMBER_COLORS.primary}18`,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: CUCUMBER_RADIUS.full,
  },
  liveText: {
    fontSize: 10,
    fontWeight: "800",
    color: CUCUMBER_COLORS.primary,
    letterSpacing: 0.5,
  },
  section: {
    marginBottom: CUCUMBER_SPACING.xl,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  sectionAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  sectionActionText: {
    fontSize: 13,
    fontWeight: "600",
    color: CUCUMBER_COLORS.primary,
  },
  periodChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  periodChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: CUCUMBER_COLORS.muted,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: CUCUMBER_SPACING.md,
  },
  statCard: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
  },
  statTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: CUCUMBER_SPACING.md,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: CUCUMBER_RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  statBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: CUCUMBER_RADIUS.full,
  },
  statBadgeText: {
    fontSize: 10,
    fontWeight: "700",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: CUCUMBER_COLORS.textSecondary,
  },
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.md,
    padding: CUCUMBER_SPACING.md,
    marginBottom: CUCUMBER_SPACING.sm,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    gap: CUCUMBER_SPACING.md,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: CUCUMBER_RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  historyContent: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
    marginBottom: 2,
  },
  historyTime: {
    fontSize: 12,
    color: CUCUMBER_COLORS.muted,
  },
  historyRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  historyConfidence: {
    fontSize: 14,
    fontWeight: "800",
  },
  emptyCard: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
  },
  emptySubtitle: {
    fontSize: 12,
    color: CUCUMBER_COLORS.muted,
    textAlign: "center",
  },
  toolsRow: {
    flexDirection: "row",
    gap: CUCUMBER_SPACING.md,
  },
  toolCard: {
    flex: 1,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  toolIcon: {
    width: 36,
    height: 36,
    borderRadius: CUCUMBER_RADIUS.md,
    backgroundColor: `${CUCUMBER_COLORS.primary}18`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  toolTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
    marginBottom: 4,
  },
  toolSubtitle: {
    fontSize: 11,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 15,
  },
});
