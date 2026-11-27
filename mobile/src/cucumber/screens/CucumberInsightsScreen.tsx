import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, StatusBar, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  CUCUMBER_COLORS,
  CUCUMBER_GRADIENTS,
  CUCUMBER_RADIUS,
  CUCUMBER_SPACING,
  CUCUMBER_TONES,
  CucumberTone,
} from "../theme/colors";
import { getCucumberStats } from "../services/cucumberHistoryService";
import type { CucumberOverviewStats } from "../types/cucumber";
import { CucumberGradient } from "../components/CucumberGradient";
import { BotanicalBackdrop, BotanicalLeaf } from "../components/CucumberLeafArt";
import { CropBadge, CucumberIconName, GlassCard, IconTile, SectionHeader } from "../components/CucumberUI";

const WEEKLY_TREND = [
  { day: "Mon", scans: 4, healthy: 3 },
  { day: "Tue", scans: 7, healthy: 6 },
  { day: "Wed", scans: 5, healthy: 4 },
  { day: "Thu", scans: 9, healthy: 8 },
  { day: "Fri", scans: 6, healthy: 5 },
  { day: "Sat", scans: 8, healthy: 7 },
  { day: "Sun", scans: 5, healthy: 4 },
];

const DISEASE_DISTRIBUTION = [
  { name: "Healthy Foliage", count: 18, color: CUCUMBER_COLORS.primary, pct: 64 },
  { name: "Powdery Mildew", count: 5, color: CUCUMBER_COLORS.warning, pct: 18 },
  { name: "Downy Mildew", count: 3, color: CUCUMBER_COLORS.danger, pct: 11 },
  { name: "Anthracnose / ALS", count: 2, color: CUCUMBER_COLORS.info, pct: 7 },
];

const CHART_HEIGHT = 120;

export default function CucumberInsightsScreen() {
  const { width } = useWindowDimensions();
  const cardWidth = (width - CUCUMBER_SPACING.xl * 2 - CUCUMBER_SPACING.md) / 2;

  const [stats, setStats] = useState<CucumberOverviewStats>({
    totalScans: 28,
    diseasesDetected: 4,
    healthyPlantsCount: 24,
    healthyPercentage: 86,
    activeAlerts: 1,
  });

  useEffect(() => {
    (async () => {
      try {
        const s = await getCucumberStats();
        setStats(s);
      } catch (err) {
        console.warn("Could not load cucumber insights:", err);
      }
    })();
  }, []);

  const statCards: {
    key: string;
    icon: CucumberIconName;
    tone: CucumberTone;
    value: string;
    label: string;
    trend: string;
    trendIcon: CucumberIconName;
  }[] = [
    {
      key: "scans",
      icon: "scan-outline",
      tone: "mint",
      value: `${stats.totalScans}`,
      label: "Total Scans",
      trend: "+18% this month",
      trendIcon: "trending-up",
    },
    {
      key: "healthy",
      icon: "shield-checkmark-outline",
      tone: "lime",
      value: `${stats.healthyPercentage}%`,
      label: "Healthy Vines",
      trend: "+4% from last week",
      trendIcon: "trending-up",
    },
    {
      key: "pathologies",
      icon: "warning-outline",
      tone: "amber",
      value: `${stats.diseasesDetected}`,
      label: "Pathologies",
      trend: "Moderate pressure",
      trendIcon: "pulse",
    },
    {
      key: "alerts",
      icon: "alert-circle-outline",
      tone: "danger",
      value: `${stats.activeAlerts}`,
      label: "Severe Alerts",
      trend: "Downy Mildew",
      trendIcon: "alert",
    },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar barStyle="light-content" backgroundColor={CUCUMBER_COLORS.background} />
      <BotanicalBackdrop height={240} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <CropBadge label="Cucumber Crop Intelligence" style={{ flexShrink: 1 }} />
            <View style={styles.periodChip}>
              <Ionicons name="calendar-outline" size={13} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.periodChipText}>Last 30 Days</Text>
            </View>
          </View>
          <Text style={styles.title}>Cucumber Insights</Text>
          <Text style={styles.subtitle}>Health metrics & disease trends across cucumber beds</Text>
        </View>

        {/* OVERVIEW STATS GRID */}
        <View style={styles.statsGrid}>
          {statCards.map((s) => {
            const t = CUCUMBER_TONES[s.tone];
            return (
              <View key={s.key} style={[styles.statCard, { width: cardWidth, borderColor: t.border }]}>
                <View style={[styles.statGlow, { backgroundColor: t.glow }]} />
                <IconTile icon={s.icon} tone={s.tone} size={36} iconSize={17} />
                <Text style={[styles.statNumber, s.tone !== "mint" && s.tone !== "lime" && { color: t.fg }]}>
                  {s.value}
                </Text>
                <Text style={styles.statLabel}>{s.label}</Text>
                <View style={[styles.trendPill, { backgroundColor: t.bg }]}>
                  <Ionicons name={s.trendIcon} size={11} color={t.fg} />
                  <Text style={[styles.statTrend, { color: t.fg }]} numberOfLines={1}>
                    {s.trend}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* WEEKLY ACTIVITY CHART */}
        <GlassCard style={styles.sectionCard} accent="mint">
          <SectionHeader
            title="Weekly Scan Activity"
            icon="bar-chart-outline"
            right={<Text style={styles.cardSubtitle}>Total vs Healthy</Text>}
          />

          <View style={styles.chartArea}>
            {[0, 1, 2].map((g) => (
              <View key={g} style={[styles.gridLine, { top: (CHART_HEIGHT / 3) * g }]} />
            ))}
            <View style={styles.chartContainer}>
              {WEEKLY_TREND.map((item, idx) => {
                const maxScans = 10;
                const barHeight = (item.scans / maxScans) * CHART_HEIGHT;
                const healthyHeight = (item.healthy / maxScans) * CHART_HEIGHT;

                return (
                  <View key={idx} style={styles.barColumn}>
                    <Text style={styles.barValue}>{item.scans}</Text>
                    <View style={[styles.barStack, { height: CHART_HEIGHT }]}>
                      <View style={[styles.barBase, { height: barHeight }]} />
                      <View style={[styles.barHealthy, { height: healthyHeight }]}>
                        <CucumberGradient colors={["#C6F36D", "#22C98B"]} steps={12} />
                      </View>
                    </View>
                    <Text style={styles.barLabel}>{item.day}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: CUCUMBER_COLORS.primary }]} />
              <Text style={styles.legendText}>Healthy Vines</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: CUCUMBER_COLORS.borderStrong }]} />
              <Text style={styles.legendText}>Total Scans</Text>
            </View>
          </View>
        </GlassCard>

        {/* DISEASE DISTRIBUTION BREAKDOWN */}
        <GlassCard style={styles.sectionCard} accent="lime">
          <SectionHeader title="Foliar Pathology Breakdown" icon="pie-chart-outline" tone="lime" />
          <Text style={styles.cardSubtitleBlock}>Identified conditions across cucumber batches</Text>

          {/* stacked overview bar */}
          <View style={styles.stackBar}>
            {DISEASE_DISTRIBUTION.map((item, idx) => (
              <View key={idx} style={{ flex: item.pct, backgroundColor: item.color }} />
            ))}
          </View>

          <View style={styles.distributionList}>
            {DISEASE_DISTRIBUTION.map((item, idx) => (
              <View key={idx} style={styles.distItem}>
                <View style={styles.distHeader}>
                  <View style={styles.distNameRow}>
                    <View style={[styles.distIndicator, { backgroundColor: item.color }]} />
                    <Text style={styles.distName}>{item.name}</Text>
                  </View>
                  <Text style={styles.distValue}>
                    {item.count} scans <Text style={[styles.distPct, { color: item.color }]}>({item.pct}%)</Text>
                  </Text>
                </View>

                <View style={styles.distProgressBg}>
                  <View style={[styles.distProgressFill, { width: `${item.pct}%`, backgroundColor: item.color }]} />
                </View>
              </View>
            ))}
          </View>
        </GlassCard>

        {/* CUCUMBER BEST PRACTICES BANNER */}
        <View style={styles.recommendationCard}>
          <CucumberGradient colors={CUCUMBER_GRADIENTS.hero} direction="horizontal" steps={20} />
          <BotanicalLeaf size={90} rotate={-30} opacity={0.08} style={{ right: -24, bottom: -30 }} />
          <View style={styles.recIcon}>
            <CucumberGradient colors={CUCUMBER_GRADIENTS.cta} steps={10} />
            <Ionicons name="sparkles" size={18} color={CUCUMBER_COLORS.onPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.recTitle}>AI Recommendation for Tomorrow</Text>
            <Text style={styles.recText}>
              Predicted morning relative humidity exceeds 85%. Prune lower leaf shading to accelerate morning dew evaporation and suppress Downy Mildew sporangia.
            </Text>
          </View>
        </View>

        <View style={{ height: 48 }} />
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
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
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
    lineHeight: 18,
  },
  periodChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
  },
  periodChipText: {
    fontSize: 11,
    fontWeight: "800",
    color: CUCUMBER_COLORS.primary,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: CUCUMBER_SPACING.md,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  statCard: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    padding: CUCUMBER_SPACING.lg,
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
  statNumber: {
    fontSize: 29,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.8,
    marginTop: 12,
    fontVariant: ["tabular-nums"],
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: CUCUMBER_COLORS.textSecondary,
    marginBottom: 10,
  },
  trendPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: CUCUMBER_RADIUS.full,
    maxWidth: "100%",
  },
  statTrend: {
    fontSize: 10.5,
    fontWeight: "800",
    flexShrink: 1,
  },
  sectionCard: {
    marginBottom: CUCUMBER_SPACING.lg,
  },
  cardSubtitle: {
    fontSize: 11,
    color: CUCUMBER_COLORS.muted,
    fontWeight: "700",
  },
  cardSubtitleBlock: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    marginTop: -4,
    marginBottom: 14,
  },
  chartArea: {
    marginTop: 4,
  },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    marginTop: 18,
    backgroundColor: CUCUMBER_COLORS.borderSoft,
  },
  chartContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  barColumn: {
    flex: 1,
    alignItems: "center",
  },
  barValue: {
    fontSize: 10,
    fontWeight: "800",
    color: CUCUMBER_COLORS.muted,
    marginBottom: 4,
    height: 14,
  },
  barStack: {
    width: 18,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  barBase: {
    position: "absolute",
    bottom: 0,
    width: 18,
    borderRadius: 7,
    backgroundColor: CUCUMBER_COLORS.cardHover,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
  },
  barHealthy: {
    width: 12,
    borderRadius: 5,
    marginBottom: 3,
    overflow: "hidden",
    backgroundColor: CUCUMBER_COLORS.primary,
  },
  barLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: CUCUMBER_COLORS.textSecondary,
    marginTop: 8,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 18,
    marginTop: 14,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 11.5,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "700",
  },
  stackBar: {
    flexDirection: "row",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    gap: 2,
    marginBottom: 16,
  },
  distributionList: {
    gap: 14,
  },
  distItem: {
    gap: 7,
  },
  distHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  distNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  distIndicator: {
    width: 8,
    height: 8,
    borderRadius: 2,
    transform: [{ rotate: "45deg" }],
  },
  distName: {
    fontSize: 13,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    flexShrink: 1,
  },
  distValue: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "700",
  },
  distPct: {
    fontWeight: "900",
  },
  distProgressBg: {
    height: 6,
    borderRadius: 3,
    backgroundColor: CUCUMBER_COLORS.track,
    overflow: "hidden",
  },
  distProgressFill: {
    height: "100%",
    borderRadius: 3,
  },
  recommendationCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    borderRadius: CUCUMBER_RADIUS.xl,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.heroBorder,
    overflow: "hidden",
  },
  recIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  recTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    marginBottom: 5,
  },
  recText: {
    fontSize: 12.5,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
  },
});
