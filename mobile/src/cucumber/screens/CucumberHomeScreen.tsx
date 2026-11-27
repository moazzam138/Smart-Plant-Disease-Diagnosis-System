import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Pressable, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
  CUCUMBER_COLORS,
  CUCUMBER_GRADIENTS,
  CUCUMBER_RADIUS,
  CUCUMBER_SPACING,
  CUCUMBER_TONES,
  CucumberTone,
} from "../theme/colors";
import { getCucumberPredictions, getCucumberStats } from "../services/cucumberHistoryService";
import type { CucumberOverviewStats, SavedCucumberPrediction } from "../types/cucumber";
import { CucumberGradient } from "../components/CucumberGradient";
import { BotanicalBackdrop, BotanicalLeaf, LeafScanner, Tendril } from "../components/CucumberLeafArt";
import {
  CucumberIconName,
  IconTile,
  PrimaryButton,
  PulseDot,
  ScalePressable,
  SectionHeader,
  StatusChip,
  EmptyState,
} from "../components/CucumberUI";
import CucumberFarmSelector from "../components/CucumberFarmSelector";

interface CucumberHomeScreenProps {
  /**
   * Kept for API compatibility with the navigator. The Cucumber home renders
   * its own Cucumber-styled farm selector (same crop context, same behaviour).
   */
  cropSelectorComponent?: React.ReactNode;
  onScanPress?: () => void;
}

interface StatDef {
  key: string;
  icon: CucumberIconName;
  tone: CucumberTone;
  badge: string;
  value: string;
  label: string;
  meter?: number;
}

export default function CucumberHomeScreen({ onScanPress }: CucumberHomeScreenProps) {
  const navigation = useNavigation<any>();
  const { width } = useWindowDimensions();
  const cardWidth = (width - CUCUMBER_SPACING.xl * 2 - CUCUMBER_SPACING.md) / 2;
  const scannerSize = Math.round(Math.min(118, Math.max(92, width * 0.27)));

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
      severityStatus: scan.severityStatus,
      affectedAreaPercent: scan.affectedAreaPercent,
      severityNote: scan.severityNote,
      model: scan.model,
      source: scan.source,
    });
  };

  const statCards: StatDef[] = [
    { key: "scans", icon: "scan-outline", tone: "mint", badge: "+8 new", value: `${stats.totalScans}`, label: "Total Scans" },
    {
      key: "diseases",
      icon: "warning-outline",
      tone: "amber",
      badge: "Mildew Alert",
      value: `${stats.diseasesDetected}`,
      label: "Diseases Detected",
    },
    {
      key: "healthy",
      icon: "heart-outline",
      tone: "lime",
      badge: "Optimal",
      value: `${stats.healthyPercentage}%`,
      label: "Healthy Plants",
      meter: stats.healthyPercentage,
    },
    {
      key: "alerts",
      icon: "notifications-outline",
      tone: "danger",
      badge: "Attention",
      value: `${stats.activeAlerts}`,
      label: "Active Alerts",
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <BotanicalBackdrop height={300} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* ================= HEADER ================= */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.logo}>
              <CucumberGradient colors={["#14513B", "#0A2A1F"]} steps={10} />
              <Ionicons name="leaf" size={22} color={CUCUMBER_COLORS.mint} />
              <View style={styles.logoBadge}>
                <Ionicons name="sparkles" size={8} color={CUCUMBER_COLORS.onPrimary} />
              </View>
            </View>

            <View style={styles.headerTextWrap}>
              <Text style={styles.appName} numberOfLines={1}>
                AgriCare <Text style={styles.appNameAccent}>AI</Text>
              </Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                Cucumber Health Monitor
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <View style={styles.statusPill}>
              <PulseDot color={CUCUMBER_COLORS.lime} size={6} />
              <Text style={styles.statusText}>Farm Ready</Text>
            </View>

            <ScalePressable
              onPress={handleOpenProfile}
              style={styles.profileRing}
              scaleTo={0.92}
              accessibilityLabel="Open profile"
            >
              <View style={styles.profileCircle}>
                <CucumberGradient colors={CUCUMBER_GRADIENTS.cta} steps={10} />
                <Text style={styles.profileLetter}>M</Text>
              </View>
              <View style={styles.profileOnline} />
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
              <View style={styles.locationIcon}>
                <Ionicons name="location" size={10} color={CUCUMBER_COLORS.primary} />
              </View>
              <Text style={styles.locationText} numberOfLines={1}>
                Bareilly, U.P., India
              </Text>
            </View>
          </View>

          <View style={styles.selectorWrapper}>
            <CucumberFarmSelector />
          </View>
        </View>

        {/* ================= CUCUMBER SCAN HERO ================= */}
        <View style={styles.heroShadow}>
          <View style={styles.heroCard}>
            <CucumberGradient colors={CUCUMBER_GRADIENTS.hero} steps={28} />
            <View style={styles.heroGlowLarge} />
            <View style={styles.heroGlowLime} />
            <BotanicalLeaf size={96} rotate={-35} opacity={0.07} style={{ left: -30, bottom: 40 }} />
            <BotanicalLeaf size={40} rotate={30} opacity={0.12} outline style={{ right: 128, top: 14 }} />
            <Tendril size={34} rotate={-30} opacity={0.22} style={{ right: 18, bottom: 112 }} />
            <View style={styles.heroDotGrid}>
              {Array.from({ length: 12 }).map((_, i) => (
                <View key={i} style={styles.heroDot} />
              ))}
            </View>

            <View style={styles.heroTop}>
              <View style={styles.heroTextArea}>
                <View style={styles.heroEyebrow}>
                  <View style={styles.heroEyebrowIcon}>
                    <Ionicons name="sparkles" size={10} color={CUCUMBER_COLORS.onPrimary} />
                  </View>
                  <Text style={styles.heroEyebrowText}>Cucumber AI Scan</Text>
                </View>

                <Text style={styles.heroTitle}>
                  Is your cucumber plant <Text style={styles.heroTitleAccent}>healthy?</Text>
                </Text>
              </View>

              <View style={styles.heroVisual}>
                <LeafScanner size={scannerSize} />
              </View>
            </View>

            <View style={styles.heroDivider} />

            <Text style={styles.heroDescription}>
              Capture or upload a cucumber leaf photo. AI detects powdery mildew, downy mildew, and gives actionable guidance.
            </Text>

            <PrimaryButton
              label="Scan Cucumber Leaf"
              icon="scan"
              onPress={handleScan}
              accessibilityLabel="Scan cucumber leaf"
              style={styles.scanButtonContainer}
            />

            <View style={styles.trustRow}>
              <View style={styles.trustItem}>
                <View style={[styles.trustIcon, { backgroundColor: CUCUMBER_TONES.lime.bg }]}>
                  <Ionicons name="flash" size={12} color={CUCUMBER_COLORS.lime} />
                </View>
                <Text style={styles.trustText}>Instant Analysis</Text>
              </View>

              <View style={styles.trustItem}>
                <View style={[styles.trustIcon, { backgroundColor: CUCUMBER_TONES.mint.bg }]}>
                  <Ionicons name="shield-checkmark" size={12} color={CUCUMBER_COLORS.primary} />
                </View>
                <Text style={styles.trustText}>6 Diseases Covered</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ================= AI MONITORING STATUS ================= */}
        <View style={styles.aiStatus}>
          <CucumberGradient colors={["#0E2A20", "#0A1813"]} direction="horizontal" steps={16} />
          <View style={styles.aiAccentBar} />
          <View style={styles.aiStatusIcon}>
            <Ionicons name="pulse" size={19} color={CUCUMBER_COLORS.primary} />
          </View>

          <View style={styles.aiStatusContent}>
            <Text style={styles.aiStatusTitle} numberOfLines={2}>
              Cucumber Crop Monitoring Active
            </Text>
            <Text style={styles.aiStatusText} numberOfLines={2}>
              Your cucumber vine beds are monitored for mildew risk.
            </Text>
          </View>

          <View style={styles.liveBadge}>
            <PulseDot color={CUCUMBER_COLORS.lime} size={5} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {/* ================= FARM OVERVIEW ================= */}
        <View style={styles.section}>
          <SectionHeader
            title="Cucumber Farm Overview"
            right={
              <View style={styles.periodChip}>
                <Ionicons name="calendar-outline" size={11} color={CUCUMBER_COLORS.primary} />
                <Text style={styles.periodChipText}>This month</Text>
              </View>
            }
          />

          <View style={styles.grid}>
            {statCards.map((s) => {
              const t = CUCUMBER_TONES[s.tone];
              return (
                <View key={s.key} style={[styles.statCard, { width: cardWidth, borderColor: t.border }]}>
                  <View style={[styles.statGlow, { backgroundColor: t.glow }]} />
                  <View style={[styles.statAccent, { backgroundColor: t.fg }]} />
                  <View style={styles.statTop}>
                    <IconTile icon={s.icon} tone={s.tone} size={36} iconSize={17} />
                    <StatusChip label={s.badge} tone={s.tone} style={styles.statChip} textStyle={styles.statChipText} />
                  </View>
                  <Text style={styles.statValue}>{s.value}</Text>
                  <Text style={styles.statLabel} numberOfLines={1}>
                    {s.label}
                  </Text>
                  {typeof s.meter === "number" ? (
                    <View style={styles.meterTrack}>
                      <View
                        style={[
                          styles.meterFill,
                          { width: `${Math.max(0, Math.min(100, s.meter))}%`, backgroundColor: t.fg },
                        ]}
                      />
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>

        {/* ================= RECENT SCAN HISTORY ================= */}
        <View style={styles.section}>
          <SectionHeader
            title="Recent Cucumber Scans"
            right={
              <Pressable onPress={handleOpenHistory} hitSlop={10} style={styles.sectionAction}>
                <Text style={styles.sectionActionText}>See all</Text>
                <Ionicons name="chevron-forward" size={13} color={CUCUMBER_COLORS.primary} />
              </Pressable>
            }
          />

          {recentScans.length === 0 ? (
            <EmptyState
              title="No cucumber scans yet"
              subtitle="Tap the scan button above to analyze your first cucumber leaf."
            />
          ) : (
            recentScans.map((scan: SavedCucumberPrediction) => {
              const isHealthy = scan.isHealthy || scan.disease.toLowerCase().includes("healthy");
              const tone: CucumberTone = isHealthy ? "mint" : scan.severity === "Severe" ? "danger" : "amber";
              const t = CUCUMBER_TONES[tone];

              return (
                <Pressable
                  key={scan.id}
                  onPress={() => handleScanDetails(scan)}
                  style={({ pressed }) => [styles.historyCard, pressed && styles.pressed]}
                >
                  <View style={[styles.historyStripe, { backgroundColor: t.fg }]} />
                  <IconTile
                    icon={isHealthy ? "checkmark-circle-outline" : "alert-circle-outline"}
                    tone={tone}
                    size={42}
                    iconSize={20}
                  />

                  <View style={styles.historyContent}>
                    <Text style={styles.historyTitle} numberOfLines={1}>
                      {scan.disease}
                    </Text>
                    <View style={styles.historyMeta}>
                      <Ionicons name="time-outline" size={11} color={CUCUMBER_COLORS.muted} />
                      <Text style={styles.historyTime}>
                        {new Date(scan.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.historyRight}>
                    <View style={[styles.confidencePill, { backgroundColor: t.bg, borderColor: t.border }]}>
                      <Text style={[styles.historyConfidence, { color: t.fg }]}>{scan.confidence}%</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={CUCUMBER_COLORS.muted} />
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        {/* ================= CUCUMBER LIBRARY TOOLS ================= */}
        <View style={styles.section}>
          <SectionHeader title="Cucumber Tools & Guides" />

          <View style={styles.toolsRow}>
            <Pressable onPress={handleOpenInsights} style={({ pressed }) => [styles.toolCard, pressed && styles.pressed]}>
              <BotanicalLeaf size={70} rotate={-30} opacity={0.06} style={{ right: -20, bottom: -22 }} />
              <View style={styles.toolTop}>
                <IconTile icon="book-outline" tone="mint" size={38} iconSize={18} />
                <Ionicons name="arrow-forward" size={15} color={CUCUMBER_COLORS.muted} />
              </View>
              <Text style={styles.toolTitle}>Cucumber Library</Text>
              <Text style={styles.toolSubtitle}>6 major diseases & remedies</Text>
            </Pressable>

            <Pressable onPress={handleOpenInsights} style={({ pressed }) => [styles.toolCard, pressed && styles.pressed]}>
              <BotanicalLeaf size={70} rotate={-30} opacity={0.06} color={CUCUMBER_COLORS.lime} style={{ right: -20, bottom: -22 }} />
              <View style={styles.toolTop}>
                <IconTile icon="analytics-outline" tone="lime" size={38} iconSize={18} />
                <Ionicons name="arrow-forward" size={15} color={CUCUMBER_COLORS.muted} />
              </View>
              <Text style={styles.toolTitle}>Mildew Risk Forecast</Text>
              <Text style={styles.toolSubtitle}>Humidity & moisture intel</Text>
            </Pressable>
          </View>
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
  scrollContent: {
    paddingHorizontal: CUCUMBER_SPACING.xl,
    paddingTop: CUCUMBER_SPACING.sm,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.99 }],
  },

  /* Header */
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.xl,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexShrink: 1,
  },
  logo: {
    width: 42,
    height: 42,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logoBadge: {
    position: "absolute",
    top: 5,
    right: 5,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: CUCUMBER_COLORS.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: {
    gap: 1,
    flexShrink: 1,
  },
  appName: {
    fontSize: 19,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.4,
  },
  appNameAccent: {
    color: CUCUMBER_COLORS.primary,
  },
  headerSubtitle: {
    fontSize: 11,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "600",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingLeft: 4,
    paddingRight: 9,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: CUCUMBER_TONES.lime.bg,
    borderWidth: 1,
    borderColor: CUCUMBER_TONES.lime.border,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "800",
    color: CUCUMBER_COLORS.lime,
    letterSpacing: 0.2,
  },
  profileRing: {
    width: 42,
    height: 42,
    borderRadius: 21,
    padding: 2,
    borderWidth: 1.5,
    borderColor: CUCUMBER_COLORS.primary,
  },
  profileCircle: {
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  profileLetter: {
    color: CUCUMBER_COLORS.onPrimary,
    fontWeight: "900",
    fontSize: 15,
  },
  profileOnline: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: CUCUMBER_COLORS.lime,
    borderWidth: 2,
    borderColor: CUCUMBER_COLORS.background,
  },

  /* Welcome */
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
    fontWeight: "600",
  },
  farmerName: {
    fontSize: 27,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.6,
    marginTop: 1,
    marginBottom: 5,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: CUCUMBER_COLORS.primaryDark,
    alignItems: "center",
    justifyContent: "center",
  },
  locationText: {
    fontSize: 12,
    color: CUCUMBER_COLORS.muted,
    fontWeight: "600",
    flexShrink: 1,
  },
  selectorWrapper: {
    marginLeft: CUCUMBER_SPACING.md,
  },

  /* Hero */
  heroShadow: {
    marginBottom: CUCUMBER_SPACING.lg,
    borderRadius: CUCUMBER_RADIUS.xxl,
    shadowColor: CUCUMBER_COLORS.primary,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
    backgroundColor: CUCUMBER_COLORS.hero,
  },
  heroCard: {
    borderRadius: CUCUMBER_RADIUS.xxl,
    padding: CUCUMBER_SPACING.xl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.heroBorder,
    overflow: "hidden",
  },
  heroGlowLarge: {
    position: "absolute",
    top: -90,
    right: -70,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "#3FE3A21A",
  },
  heroGlowLime: {
    position: "absolute",
    bottom: -80,
    right: 40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "#C6F36D0D",
  },
  heroDotGrid: {
    position: "absolute",
    left: 16,
    bottom: 14,
    width: 40,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    opacity: 0.25,
  },
  heroDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: CUCUMBER_COLORS.primary,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heroTextArea: {
    flex: 1,
    paddingRight: CUCUMBER_SPACING.md,
  },
  heroEyebrow: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingLeft: 4,
    paddingRight: 10,
    paddingVertical: 4,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: "#3FE3A21A",
    borderWidth: 1,
    borderColor: "#3FE3A23A",
    marginBottom: 12,
  },
  heroEyebrowIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: CUCUMBER_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  heroEyebrowText: {
    fontSize: 11,
    fontWeight: "800",
    color: CUCUMBER_COLORS.primaryLight,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  heroTitle: {
    fontSize: 23,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    lineHeight: 29,
    letterSpacing: -0.5,
  },
  heroTitleAccent: {
    color: CUCUMBER_COLORS.lime,
  },
  heroVisual: {
    alignItems: "center",
    justifyContent: "center",
  },
  heroDivider: {
    height: 1,
    backgroundColor: "#3FE3A21F",
    marginVertical: CUCUMBER_SPACING.md,
  },
  heroDescription: {
    fontSize: 13.5,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  scanButtonContainer: {
    marginTop: 0,
  },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 10,
    marginTop: CUCUMBER_SPACING.md,
  },
  trustItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingLeft: 4,
    paddingRight: 11,
    paddingVertical: 4,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: "#03130C66",
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  trustIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  trustText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
  },

  /* Monitoring */
  aiStatus: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: CUCUMBER_RADIUS.xl,
    paddingVertical: CUCUMBER_SPACING.lg,
    paddingLeft: CUCUMBER_SPACING.lg + 4,
    paddingRight: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    marginBottom: CUCUMBER_SPACING.xxl,
    gap: CUCUMBER_SPACING.md,
    overflow: "hidden",
  },
  aiAccentBar: {
    position: "absolute",
    left: 0,
    top: 14,
    bottom: 14,
    width: 3,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: CUCUMBER_COLORS.lime,
  },
  aiStatusIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: CUCUMBER_COLORS.primaryDark,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    alignItems: "center",
    justifyContent: "center",
  },
  aiStatusContent: {
    flex: 1,
  },
  aiStatusTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    marginBottom: 3,
  },
  aiStatusText: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 17,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: CUCUMBER_COLORS.backgroundDeep,
    paddingLeft: 5,
    paddingRight: 9,
    paddingVertical: 4,
    borderRadius: CUCUMBER_RADIUS.full,
    borderWidth: 1,
    borderColor: CUCUMBER_TONES.lime.border,
  },
  liveText: {
    fontSize: 10,
    fontWeight: "900",
    color: CUCUMBER_COLORS.lime,
    letterSpacing: 1.2,
  },

  /* Sections */
  section: {
    marginBottom: CUCUMBER_SPACING.xxl,
  },
  sectionAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: "#3FE3A214",
  },
  sectionActionText: {
    fontSize: 12,
    fontWeight: "800",
    color: CUCUMBER_COLORS.primary,
  },
  periodChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  periodChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: CUCUMBER_COLORS.textSecondary,
  },

  /* Stats */
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: CUCUMBER_SPACING.md,
  },
  statCard: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    padding: CUCUMBER_SPACING.lg,
    paddingTop: CUCUMBER_SPACING.lg + 2,
    borderWidth: 1,
    overflow: "hidden",
  },
  statGlow: {
    position: "absolute",
    top: -40,
    right: -40,
    width: 110,
    height: 110,
    borderRadius: 55,
  },
  statAccent: {
    position: "absolute",
    top: 0,
    left: 18,
    width: 28,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  statTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: CUCUMBER_SPACING.md,
    gap: 6,
  },
  statChip: {
    flexShrink: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  statChipText: {
    fontSize: 10,
    letterSpacing: 0.1,
  },
  statValue: {
    fontSize: 30,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.8,
    marginBottom: 2,
    fontVariant: ["tabular-nums"],
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: CUCUMBER_COLORS.textSecondary,
  },
  meterTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: CUCUMBER_COLORS.track,
    marginTop: 10,
    overflow: "hidden",
  },
  meterFill: {
    height: "100%",
    borderRadius: 3,
  },

  /* Recent scans */
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: CUCUMBER_SPACING.md,
    paddingLeft: CUCUMBER_SPACING.md + 4,
    paddingRight: CUCUMBER_SPACING.md,
    marginBottom: CUCUMBER_SPACING.sm + 2,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    gap: CUCUMBER_SPACING.md,
    overflow: "hidden",
  },
  historyStripe: {
    position: "absolute",
    left: 0,
    top: 12,
    bottom: 12,
    width: 3,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  historyContent: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    marginBottom: 3,
  },
  historyMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  historyTime: {
    fontSize: 11.5,
    color: CUCUMBER_COLORS.muted,
    fontWeight: "600",
  },
  historyRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  confidencePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: CUCUMBER_RADIUS.full,
    borderWidth: 1,
  },
  historyConfidence: {
    fontSize: 12.5,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },

  /* Tools */
  toolsRow: {
    flexDirection: "row",
    gap: CUCUMBER_SPACING.md,
  },
  toolCard: {
    flex: 1,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    overflow: "hidden",
  },
  toolTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  toolTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    marginBottom: 4,
  },
  toolSubtitle: {
    fontSize: 11.5,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 16,
  },
});
