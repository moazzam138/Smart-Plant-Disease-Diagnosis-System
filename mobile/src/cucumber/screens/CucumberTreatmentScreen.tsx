import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import { getCucumberDiseaseByKey } from "../data/cucumberDiseases";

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

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Treatment & Care</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* HERO CARD */}
        <View style={styles.diseaseHero}>
          <View style={styles.heroHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cropTag}>CUCUMBER GUIDELINES</Text>
              <Text style={styles.diseaseTitle}>{disease}</Text>
              {resolvedScientific ? (
                <Text style={styles.scientific}>{resolvedScientific}</Text>
              ) : null}
            </View>
            <View style={styles.severityBadge}>
              <Text style={styles.severityBadgeText}>{severity}</Text>
            </View>
          </View>
          <Text style={styles.diseaseDesc}>{diseaseInfo.description}</Text>
        </View>

        {/* IMMEDIATE FIELD ACTIONS */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={styles.iconCircle}>
              <Ionicons name="flash-outline" size={18} color={CUCUMBER_COLORS.primary} />
            </View>
            <Text style={styles.sectionTitle}>Immediate Actions (Next 24 Hours)</Text>
          </View>
          {treatment.map((step: string, idx: number) => (
            <View key={idx} style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{idx + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>

        {/* LONG TERM PREVENTION */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <View style={[styles.iconCircle, { backgroundColor: `${CUCUMBER_COLORS.warning}22` }]}>
              <Ionicons name="shield-checkmark-outline" size={18} color={CUCUMBER_COLORS.warning} />
            </View>
            <Text style={styles.sectionTitle}>Prevention & Trellis Management</Text>
          </View>
          {prevention.map((tip: string, idx: number) => (
            <View key={idx} style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>

        {/* AGRICULTURAL ADVISORY NOTE */}
        <View style={styles.advisoryCard}>
          <Ionicons name="information-circle" size={20} color={CUCUMBER_COLORS.primary} />
          <Text style={styles.advisoryText}>
            Guidance is educational. Verify local fungicide regulations and organic standards with your district agriculture extension specialist.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => navigation.navigate("MainTabs", { screen: "Home" })}
          activeOpacity={0.85}
        >
          <Text style={styles.doneButtonText}>Back to Cucumber Dashboard</Text>
        </TouchableOpacity>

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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.lg,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
  },
  diseaseHero: {
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    borderRadius: CUCUMBER_RADIUS.xl,
    padding: CUCUMBER_SPACING.xl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  cropTag: {
    fontSize: 11,
    fontWeight: "800",
    color: CUCUMBER_COLORS.primary,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  diseaseTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
  },
  scientific: {
    fontSize: 13,
    fontStyle: "italic",
    color: CUCUMBER_COLORS.textSecondary,
    marginTop: 2,
  },
  severityBadge: {
    backgroundColor: `${CUCUMBER_COLORS.warning}22`,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
  },
  severityBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: CUCUMBER_COLORS.warning,
  },
  diseaseDesc: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 19,
  },
  sectionCard: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    marginBottom: CUCUMBER_SPACING.lg,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: `${CUCUMBER_COLORS.primary}22`,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: "800",
    color: CUCUMBER_COLORS.primary,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
  },
  advisoryCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.md,
    padding: CUCUMBER_SPACING.md,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    marginBottom: CUCUMBER_SPACING.xl,
  },
  advisoryText: {
    flex: 1,
    fontSize: 11,
    color: CUCUMBER_COLORS.muted,
    lineHeight: 16,
  },
  doneButton: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: 15,
    alignItems: "center",
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
  },
  doneButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: CUCUMBER_COLORS.primary,
  },
});
