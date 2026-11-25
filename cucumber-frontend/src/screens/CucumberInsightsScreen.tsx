import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import { getCucumberPredictions, getCucumberStats } from "../services/cucumberHistoryService";
import type { CucumberOverviewStats } from "../types/cucumber";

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

export default function CucumberInsightsScreen() {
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={CUCUMBER_COLORS.background} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <View style={styles.cropBadge}>
              <Ionicons name="leaf" size={12} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.cropBadgeText}>Cucumber Crop Intelligence</Text>
            </View>
            <Text style={styles.title}>Cucumber Insights</Text>
            <Text style={styles.subtitle}>Health metrics & disease trends across cucumber beds</Text>
          </View>
          <View style={styles.periodChip}>
            <Ionicons name="calendar-outline" size={14} color={CUCUMBER_COLORS.primary} />
            <Text style={styles.periodChipText}>Last 30 Days</Text>
          </View>
        </View>

        {/* OVERVIEW STATS GRID */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={styles.statIconBox}>
              <Ionicons name="scan-outline" size={18} color={CUCUMBER_COLORS.primary} />
            </View>
            <Text style={styles.statNumber}>{stats.totalScans}</Text>
            <Text style={styles.statLabel}>Total Scans</Text>
            <Text style={styles.statTrend}>+18% this month</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statIconBox}>
              <Ionicons name="shield-checkmark-outline" size={18} color={CUCUMBER_COLORS.primary} />
            </View>
            <Text style={styles.statNumber}>{stats.healthyPercentage}%</Text>
            <Text style={styles.statLabel}>Healthy Vines</Text>
            <Text style={styles.statTrend}>+4% from last week</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: `${CUCUMBER_COLORS.warning}20` }]}>
              <Ionicons name="warning-outline" size={18} color={CUCUMBER_COLORS.warning} />
            </View>
            <Text style={[styles.statNumber, { color: CUCUMBER_COLORS.warning }]}>
              {stats.diseasesDetected}
            </Text>
            <Text style={styles.statLabel}>Pathologies</Text>
            <Text style={[styles.statTrend, { color: CUCUMBER_COLORS.warning }]}>
              Moderate pressure
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIconBox, { backgroundColor: `${CUCUMBER_COLORS.danger}20` }]}>
              <Ionicons name="alert-circle-outline" size={18} color={CUCUMBER_COLORS.danger} />
            </View>
            <Text style={[styles.statNumber, { color: CUCUMBER_COLORS.danger }]}>
              {stats.activeAlerts}
            </Text>
            <Text style={styles.statLabel}>Severe Alerts</Text>
            <Text style={[styles.statTrend, { color: CUCUMBER_COLORS.danger }]}>
              Downy Mildew
            </Text>
          </View>
        </View>

        {/* WEEKLY ACTIVITY CHART */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Weekly Scan Activity</Text>
            <Text style={styles.cardSubtitle}>Total vs Healthy</Text>
          </View>

          <View style={styles.chartContainer}>
            {WEEKLY_TREND.map((item, idx) => {
              const maxScans = 10;
              const barHeight = (item.scans / maxScans) * 110;
              const healthyHeight = (item.healthy / maxScans) * 110;

              return (
                <View key={idx} style={styles.barColumn}>
                  <View style={styles.barStack}>
                    <View style={[styles.barBase, { height: barHeight }]} />
                    <View style={[styles.barHealthy, { height: healthyHeight }]} />
                  </View>
                  <Text style={styles.barLabel}>{item.day}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: CUCUMBER_COLORS.primary }]} />
              <Text style={styles.legendText}>Healthy Vines</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: CUCUMBER_COLORS.cardHover }]} />
              <Text style={styles.legendText}>Total Scans</Text>
            </View>
          </View>
        </View>

        {/* DISEASE DISTRIBUTION BREAKDOWN */}
        <View style={styles.sectionCard}>
          <Text style={styles.cardTitle}>Foliar Pathology Breakdown</Text>
          <Text style={styles.cardSubtitle}>Identified conditions across cucumber batches</Text>

          <View style={styles.distributionList}>
            {DISEASE_DISTRIBUTION.map((item, idx) => (
              <View key={idx} style={styles.distItem}>
                <View style={styles.distHeader}>
                  <View style={styles.distNameRow}>
                    <View style={[styles.distIndicator, { backgroundColor: item.color }]} />
                    <Text style={styles.distName}>{item.name}</Text>
                  </View>
                  <Text style={styles.distValue}>
                    {item.count} scans ({item.pct}%)
                  </Text>
                </View>

                <View style={styles.distProgressBg}>
                  <View
                    style={[
                      styles.distProgressFill,
                      { width: `${item.pct}%`, backgroundColor: item.color },
                    ]}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* CUCUMBER BEST PRACTICES BANNER */}
        <View style={styles.recommendationCard}>
          <Ionicons name="sparkles" size={20} color={CUCUMBER_COLORS.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.recTitle}>AI Recommendation for Tomorrow</Text>
            <Text style={styles.recText}>
              Predicted morning relative humidity exceeds 85%. Prune lower leaf shading to accelerate morning dew evaporation and suppress Downy Mildew sporangia.
            </Text>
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
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.xl,
  },
  cropBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  cropBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: CUCUMBER_COLORS.primary,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
  },
  subtitle: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    marginTop: 2,
  },
  periodChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  periodChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: CUCUMBER_COLORS.textSecondary,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: CUCUMBER_SPACING.md,
    marginBottom: CUCUMBER_SPACING.xl,
  },
  statCard: {
    width: "47.5%",
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.md,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  statIconBox: {
    width: 34,
    height: 34,
    borderRadius: CUCUMBER_RADIUS.md,
    backgroundColor: `${CUCUMBER_COLORS.primary}18`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: CUCUMBER_COLORS.textSecondary,
    marginBottom: 4,
  },
  statTrend: {
    fontSize: 10,
    fontWeight: "700",
    color: CUCUMBER_COLORS.primary,
  },
  sectionCard: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    marginBottom: CUCUMBER_SPACING.xl,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: CUCUMBER_COLORS.muted,
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 130,
    paddingTop: 10,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: CUCUMBER_COLORS.border,
    marginBottom: 14,
  },
  barColumn: {
    alignItems: "center",
    width: 28,
  },
  barStack: {
    width: 14,
    height: 110,
    justifyContent: "flex-end",
    position: "relative",
  },
  barBase: {
    width: "100%",
    backgroundColor: CUCUMBER_COLORS.cardHover,
    borderRadius: 7,
    position: "absolute",
    bottom: 0,
  },
  barHealthy: {
    width: "100%",
    backgroundColor: CUCUMBER_COLORS.primary,
    borderRadius: 7,
    position: "absolute",
    bottom: 0,
  },
  barLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: CUCUMBER_COLORS.muted,
    marginTop: 6,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 20,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "500",
  },
  distributionList: {
    marginTop: 14,
    gap: 12,
  },
  distItem: {
    gap: 6,
  },
  distHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  distNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  distIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  distName: {
    fontSize: 13,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
  },
  distValue: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "600",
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
    gap: 12,
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
  },
  recTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    marginBottom: 4,
  },
  recText: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
  },
});
