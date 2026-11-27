import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  CUCUMBER_COLORS,
  CUCUMBER_GRADIENTS,
  CUCUMBER_RADIUS,
  CUCUMBER_SPACING,
  CUCUMBER_TONES,
  CucumberTone,
} from "../theme/colors";
import { getCucumberDiseaseByKey } from "../data/cucumberDiseases";
import { CucumberGradient } from "../components/CucumberGradient";
import { BotanicalBackdrop, BotanicalLeaf, Tendril } from "../components/CucumberLeafArt";
import { GlassCard, IconTile, PrimaryButton, ScreenHeader, SectionHeader, StatusChip } from "../components/CucumberUI";

export default function CucumberTreatmentScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const {
    disease = "Powdery Mildew",
    scientificName,
    severity = "Moderate",
    confidence = 94,
    treatment: passedTreatment,
    prevention: passedPrevention,
  } = route.params || {};

  const diseaseInfo = getCucumberDiseaseByKey(disease);
  const resolvedScientific = scientificName || diseaseInfo.scientificName;
  const treatment = passedTreatment || diseaseInfo.management;
  const prevention = passedPrevention || diseaseInfo.prevention;

  const severityTone: CucumberTone =
    severity === "Severe" ? "danger" : severity === "Mild" ? "lime" : severity === "Unknown" ? "info" : "amber";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <BotanicalBackdrop height={240} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <ScreenHeader title="Treatment & Care" onBack={() => navigation.goBack()} />

        {/* HERO CARD */}
        <View style={styles.diseaseHero}>
          <CucumberGradient colors={CUCUMBER_GRADIENTS.hero} steps={24} />
          <View style={styles.heroGlow} />
          <BotanicalLeaf size={110} rotate={-30} opacity={0.07} style={{ right: -30, bottom: -36 }} />
          <Tendril size={34} rotate={10} opacity={0.25} style={{ right: 22, top: 70 }} />

          <View style={styles.heroHeader}>
            <View style={{ flex: 1 }}>
              <View style={styles.cropTagRow}>
                <Ionicons name="leaf" size={11} color={CUCUMBER_COLORS.lime} />
                <Text style={styles.cropTag}>CUCUMBER GUIDELINES</Text>
              </View>
              <Text style={styles.diseaseTitle}>{disease}</Text>
              {resolvedScientific ? <Text style={styles.scientific}>{resolvedScientific}</Text> : null}
            </View>
            <StatusChip label={severity} tone={severityTone} dot style={styles.severityBadge} />
          </View>

          <View style={styles.heroMetaRow}>
            <View style={styles.heroMeta}>
              <Ionicons name="analytics-outline" size={13} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.heroMetaText}>{confidence}% confidence</Text>
            </View>
          </View>

          <View style={styles.heroDivider} />
          <Text style={styles.diseaseDesc}>{diseaseInfo.description}</Text>
        </View>

        {/* IMMEDIATE FIELD ACTIONS */}
        <GlassCard style={styles.sectionCard} accent="mint">
          <SectionHeader title="Immediate Actions (Next 24 Hours)" icon="flash-outline" tone="mint" />
          <View style={styles.timeline}>
            {treatment.map((step: string, idx: number) => {
              const isLast = idx === treatment.length - 1;
              return (
                <View key={idx} style={styles.stepItem}>
                  <View style={styles.stepRail}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{idx + 1}</Text>
                    </View>
                    {!isLast ? <View style={styles.stepLine} /> : null}
                  </View>
                  <Text style={[styles.stepText, !isLast && { paddingBottom: 14 }]}>{step}</Text>
                </View>
              );
            })}
          </View>
        </GlassCard>

        {/* LONG TERM PREVENTION */}
        <GlassCard style={styles.sectionCard} accent="lime" leaf>
          <SectionHeader title="Prevention & Trellis Management" icon="shield-checkmark-outline" tone="lime" />
          <View style={styles.tips}>
            {prevention.map((tip: string, idx: number) => (
              <View key={idx} style={styles.tipItem}>
                <View style={styles.tipCheck}>
                  <Ionicons name="checkmark" size={12} color={CUCUMBER_COLORS.onPrimary} />
                </View>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </GlassCard>

        {/* AGRICULTURAL ADVISORY NOTE */}
        <View style={styles.advisoryCard}>
          <IconTile icon="information-circle" tone="info" size={34} iconSize={18} />
          <Text style={styles.advisoryText}>
            Guidance is educational. Verify local fungicide regulations and organic standards with your district agriculture extension specialist.
          </Text>
        </View>

        <PrimaryButton
          label="Back to Cucumber Dashboard"
          icon="home-outline"
          onPress={() => navigation.navigate("MainTabs", { screen: "Home" })}
        />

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
    paddingTop: CUCUMBER_SPACING.sm,
  },
  diseaseHero: {
    borderRadius: CUCUMBER_RADIUS.xxl,
    padding: CUCUMBER_SPACING.xl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.heroBorder,
    marginBottom: CUCUMBER_SPACING.lg,
    overflow: "hidden",
  },
  heroGlow: {
    position: "absolute",
    top: -80,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#3FE3A21A",
  },
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  cropTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 8,
  },
  cropTag: {
    fontSize: 10.5,
    fontWeight: "900",
    color: CUCUMBER_COLORS.lime,
    letterSpacing: 1.2,
  },
  diseaseTitle: {
    fontSize: 25,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  scientific: {
    fontSize: 13,
    fontStyle: "italic",
    color: CUCUMBER_COLORS.primaryLight,
    opacity: 0.85,
    marginTop: 3,
  },
  severityBadge: {
    paddingVertical: 6,
    paddingHorizontal: 11,
  },
  heroMetaRow: {
    flexDirection: "row",
    gap: 8,
  },
  heroMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: "#03130C66",
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  heroMetaText: {
    fontSize: 11.5,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  heroDivider: {
    height: 1,
    backgroundColor: "#3FE3A21F",
    marginVertical: CUCUMBER_SPACING.md,
  },
  diseaseDesc: {
    fontSize: 13.5,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 20,
  },
  sectionCard: {
    marginBottom: CUCUMBER_SPACING.lg,
  },
  timeline: {
    marginTop: 2,
  },
  stepItem: {
    flexDirection: "row",
    gap: 12,
  },
  stepRail: {
    alignItems: "center",
  },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: 9,
    backgroundColor: CUCUMBER_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: "900",
    color: CUCUMBER_COLORS.onPrimary,
  },
  stepLine: {
    flex: 1,
    width: 2,
    marginVertical: 4,
    borderRadius: 1,
    backgroundColor: CUCUMBER_TONES.mint.border,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    color: CUCUMBER_COLORS.text,
    lineHeight: 19,
    paddingTop: 3,
  },
  tips: {
    gap: 12,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  tipCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: CUCUMBER_COLORS.lime,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 19,
  },
  advisoryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: CUCUMBER_COLORS.infoBg,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.md,
    borderWidth: 1,
    borderColor: CUCUMBER_TONES.info.border,
    marginBottom: CUCUMBER_SPACING.xl,
  },
  advisoryText: {
    flex: 1,
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 17,
  },
});
