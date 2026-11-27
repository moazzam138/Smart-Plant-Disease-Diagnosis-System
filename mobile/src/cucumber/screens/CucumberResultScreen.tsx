import React, { useRef, useState } from "react";
import { Alert, View, Text, StyleSheet, Image, ScrollView } from "react-native";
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
import { saveCucumberPrediction } from "../services/cucumberHistoryService";
import { getCucumberDiseaseByKey } from "../data/cucumberDiseases";
import { CucumberGradient } from "../components/CucumberGradient";
import { BotanicalBackdrop, BotanicalLeaf, CucumberLeaf } from "../components/CucumberLeafArt";
import {
  BulletRow,
  GhostButton,
  GlassCard,
  IconTile,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
  SectionHeader,
  StatusChip,
} from "../components/CucumberUI";

export default function CucumberResultScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const {
    imageUri,
    disease = "Powdery Mildew",
    scientificName,
    confidence = 94,
    severity = "Moderate",
    model = "AgriCare CucumberNet-v2 (Demo)",
    source = "mock",
    symptoms: routeSymptoms,
    causes: routeCauses,
    treatment: routeTreatment,
    prevention: routePrevention,
    notes,
  } = route.params || {};

  const savingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Retrieve comprehensive disease knowledge base
  const diseaseInfo = getCucumberDiseaseByKey(disease);
  const resolvedScientific = scientificName || diseaseInfo.scientificName;
  const symptoms = routeSymptoms || diseaseInfo.symptoms;
  const causes = routeCauses || diseaseInfo.causes;
  const treatment = routeTreatment || diseaseInfo.management;
  const prevention = routePrevention || diseaseInfo.prevention;
  const isHealthy = diseaseInfo.key === "healthy" || disease.toLowerCase().includes("healthy");

  const scanTimestamp = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const saveToHistory = async () => {
    if (savingRef.current || isSaved) return;

    savingRef.current = true;
    setIsSaving(true);
    try {
      await saveCucumberPrediction({
        imageUri: imageUri ?? null,
        disease,
        scientificName: resolvedScientific,
        confidence,
        severity,
        model,
        source,
        isHealthy,
        symptoms,
        causes,
        treatment,
        prevention,
        notes,
      });
      setIsSaved(true);
      Alert.alert(
        "Saved to Cucumber History",
        "This scan result has been safely preserved in your cucumber history.",
        [
          { text: "View History", onPress: () => navigation.navigate("MainTabs", { screen: "History" }) },
          { text: "Stay here", style: "cancel" },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Could Not Save",
        error instanceof Error ? error.message : "Unable to save cucumber scan. Please try again."
      );
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const viewTreatment = () => {
    navigation.navigate("Treatment", {
      disease,
      scientificName: resolvedScientific,
      severity,
      confidence,
      crop: "cucumber",
      treatment,
      prevention,
    });
  };

  const scanAnotherLeaf = () => {
    navigation.navigate("MainTabs", { screen: "Scan" });
  };

  const severityTone: CucumberTone = isHealthy ? "mint" : severity === "Severe" ? "danger" : "amber";
  const st = CUCUMBER_TONES[severityTone];
  const confidencePct = Math.max(0, Math.min(100, Number(confidence) || 0));

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <BotanicalBackdrop height={240} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* HEADER */}
        <ScreenHeader title="Cucumber Leaf Diagnosis" onBack={() => navigation.goBack()} />

        {/* CROP IDENTIFIER PILL */}
        <View style={styles.cropIdentifier}>
          <Ionicons name="leaf" size={12} color={CUCUMBER_COLORS.primary} />
          <Text style={styles.cropIdentifierText} numberOfLines={1}>
            Cucumber Farm Diagnosis • {scanTimestamp}
          </Text>
        </View>

        {/* IMAGE PREVIEW */}
        <View style={[styles.imageContainer, { borderColor: st.border }]}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.imagePlaceholder}>
              <CucumberGradient colors={CUCUMBER_GRADIENTS.hero} steps={20} />
              <CucumberLeaf size={110} />
              <Text style={styles.imagePlaceholderText}>Cucumber Foliage</Text>
            </View>
          )}
          {imageUri ? <View style={styles.imageShade} /> : null}
          <View style={styles.imageChipRow}>
            <StatusChip
              label={isHealthy ? "No disease detected" : "Disease detected"}
              tone={severityTone}
              pulse
              style={styles.imageChip}
            />
          </View>
        </View>

        {/* RESULT CARD */}
        <View style={[styles.resultCard, { borderColor: st.border }]}>
          <CucumberGradient colors={["#0E2A20", "#0A1612"]} steps={20} />
          <BotanicalLeaf size={120} rotate={-30} opacity={0.05} style={{ right: -36, top: -30 }} />
          <View style={[styles.resultAccent, { backgroundColor: st.fg }]} />

          <View style={styles.resultHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>DIAGNOSED CONDITION</Text>
              <Text style={styles.disease}>{disease}</Text>
              {resolvedScientific ? <Text style={styles.scientificName}>{resolvedScientific}</Text> : null}
            </View>

            <View
              style={[
                styles.statusIconBox,
                isHealthy ? styles.iconHealthy : { backgroundColor: st.bg, borderColor: st.border },
              ]}
            >
              <Ionicons
                name={isHealthy ? "checkmark" : "alert"}
                size={24}
                color={isHealthy ? CUCUMBER_COLORS.onPrimary : st.fg}
              />
            </View>
          </View>

          {/* CONFIDENCE BAR */}
          <View style={styles.confidenceRow}>
            <View>
              <Text style={styles.confidenceLabel}>AI Diagnostic Confidence</Text>
            </View>
            <Text style={styles.confidenceValue}>
              {confidence}
              <Text style={styles.confidencePct}>%</Text>
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View style={[styles.progressFill, { width: `${confidencePct}%` }]}>
              <CucumberGradient colors={CUCUMBER_GRADIENTS.lime} direction="horizontal" steps={14} />
            </View>
          </View>

          {/* SEVERITY INDICATOR */}
          <View style={[styles.severityBox, { backgroundColor: st.bg, borderColor: st.border }]}>
            <Ionicons
              name={severity === "Severe" ? "alert-circle" : "warning-outline"}
              size={20}
              color={severity === "Severe" ? CUCUMBER_COLORS.danger : CUCUMBER_COLORS.warning}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.severityLabel}>Severity Level</Text>
              <Text
                style={[
                  styles.severityValue,
                  severity === "Severe" && { color: CUCUMBER_COLORS.danger },
                  isHealthy && { color: CUCUMBER_COLORS.primary },
                ]}
              >
                {severity}
              </Text>
            </View>
            <View style={styles.severityScale}>
              {["Mild", "Moderate", "Severe"].map((lvl) => (
                <View
                  key={lvl}
                  style={[
                    styles.severityTick,
                    lvl === severity && { backgroundColor: st.fg, height: 16 },
                  ]}
                />
              ))}
            </View>
          </View>
        </View>

        {/* DATA SOURCE & TRANSPARENCY NOTICE */}
        <View
          style={[
            styles.sourceNotice,
            source === "mock"
              ? { borderColor: CUCUMBER_TONES.amber.border, backgroundColor: CUCUMBER_TONES.amber.bg }
              : { borderColor: CUCUMBER_TONES.mint.border, backgroundColor: CUCUMBER_TONES.mint.bg },
          ]}
        >
          <Ionicons
            name={source === "mock" ? "flask-outline" : "cloud-done-outline"}
            size={18}
            color={source === "mock" ? CUCUMBER_COLORS.warning : CUCUMBER_COLORS.primary}
          />
          <Text style={styles.sourceNoticeText}>
            {source === "mock"
              ? `Demo/Sample Mode: Model (${model}). Backend cucumber AI endpoint pending.`
              : `Verified AI Prediction: ${model}`}
          </Text>
        </View>

        {/* SYMPTOMS SECTION */}
        {symptoms && symptoms.length > 0 ? (
          <GlassCard style={styles.detailSection} accent="mint">
            <SectionHeader title="Observed Symptoms" icon="eye-outline" tone="mint" />
            <View style={styles.bullets}>
              {symptoms.map((symptom: string, idx: number) => (
                <BulletRow key={idx} text={symptom} tone="mint" />
              ))}
            </View>
          </GlassCard>
        ) : null}

        {/* POSSIBLE CAUSES */}
        {causes && causes.length > 0 ? (
          <GlassCard style={styles.detailSection} accent="amber">
            <SectionHeader title="Likely Causes & Vectors" icon="help-circle-outline" tone="amber" />
            <View style={styles.bullets}>
              {causes.map((cause: string, idx: number) => (
                <BulletRow key={idx} text={cause} tone="amber" />
              ))}
            </View>
          </GlassCard>
        ) : null}

        {/* PRIMARY ACTIONS */}
        <PrimaryButton
          label="View Treatment & Prevention"
          icon="medkit-outline"
          onPress={viewTreatment}
          style={{ marginBottom: CUCUMBER_SPACING.md }}
        />

        <SecondaryButton
          label={isSaved ? "Saved in Cucumber History" : "Save to Cucumber History"}
          icon={isSaved ? "checkmark-circle-outline" : "bookmark-outline"}
          loading={isSaving}
          disabled={isSaving || isSaved}
          tone={isSaved ? "lime" : "mint"}
          onPress={saveToHistory}
          style={{ marginBottom: CUCUMBER_SPACING.xs }}
        />

        <GhostButton label="Scan Another Cucumber Leaf" icon="scan-outline" onPress={scanAnotherLeaf} />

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
  content: {
    paddingHorizontal: CUCUMBER_SPACING.xl,
    paddingTop: CUCUMBER_SPACING.sm,
  },
  cropIdentifier: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: CUCUMBER_SPACING.md,
    alignSelf: "center",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    maxWidth: "100%",
  },
  cropIdentifierText: {
    fontSize: 11.5,
    fontWeight: "700",
    color: CUCUMBER_COLORS.textSecondary,
    flexShrink: 1,
  },
  imageContainer: {
    width: "100%",
    height: 250,
    borderRadius: CUCUMBER_RADIUS.xxl,
    overflow: "hidden",
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageShade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 64,
    backgroundColor: "#03130C8C",
  },
  imageChipRow: {
    position: "absolute",
    left: 14,
    bottom: 14,
    right: 14,
    flexDirection: "row",
  },
  imageChip: {
    paddingVertical: 6,
    paddingHorizontal: 11,
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  imagePlaceholderText: {
    color: CUCUMBER_COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "700",
  },
  resultCard: {
    borderRadius: CUCUMBER_RADIUS.xxl,
    padding: CUCUMBER_SPACING.xl,
    borderWidth: 1,
    marginBottom: CUCUMBER_SPACING.lg,
    overflow: "hidden",
  },
  resultAccent: {
    position: "absolute",
    top: 0,
    left: 28,
    width: 48,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: CUCUMBER_SPACING.xl,
    gap: 12,
  },
  label: {
    fontSize: 10.5,
    fontWeight: "900",
    color: CUCUMBER_COLORS.muted,
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  disease: {
    fontSize: 25,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  scientificName: {
    fontSize: 13,
    fontStyle: "italic",
    color: CUCUMBER_COLORS.primaryLight,
    marginTop: 4,
    opacity: 0.85,
  },
  statusIconBox: {
    width: 50,
    height: 50,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  iconHealthy: {
    backgroundColor: CUCUMBER_COLORS.primary,
    borderColor: CUCUMBER_COLORS.primaryLight,
  },
  confidenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 10,
  },
  confidenceLabel: {
    fontSize: 12.5,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "700",
  },
  confidenceValue: {
    fontSize: 26,
    fontWeight: "900",
    color: CUCUMBER_COLORS.lime,
    letterSpacing: -0.6,
    fontVariant: ["tabular-nums"],
  },
  confidencePct: {
    fontSize: 15,
    color: CUCUMBER_COLORS.lime,
  },
  progressBackground: {
    height: 10,
    borderRadius: 5,
    backgroundColor: CUCUMBER_COLORS.track,
    overflow: "hidden",
    marginBottom: CUCUMBER_SPACING.lg,
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: CUCUMBER_COLORS.lime,
  },
  severityBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.md,
    borderWidth: 1,
  },
  severityLabel: {
    fontSize: 11,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "700",
  },
  severityValue: {
    fontSize: 15,
    fontWeight: "900",
    color: CUCUMBER_COLORS.warning,
  },
  severityScale: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  severityTick: {
    width: 6,
    height: 10,
    borderRadius: 3,
    backgroundColor: "#FFFFFF1F",
  },
  sourceNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.md,
    borderWidth: 1,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  sourceNoticeText: {
    flex: 1,
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 17,
  },
  detailSection: {
    marginBottom: CUCUMBER_SPACING.lg,
  },
  bullets: {
    gap: 10,
  },
});
