import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import { saveCucumberPrediction } from "../services/cucumberHistoryService";
import { getCucumberDiseaseByKey } from "../data/cucumberDiseases";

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

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Cucumber Leaf Diagnosis</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* CROP IDENTIFIER PILL */}
        <View style={styles.cropIdentifier}>
          <Ionicons name="leaf" size={13} color={CUCUMBER_COLORS.primary} />
          <Text style={styles.cropIdentifierText}>Cucumber Farm Diagnosis • {scanTimestamp}</Text>
        </View>

        {/* IMAGE PREVIEW */}
        <View style={styles.imageContainer}>
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="leaf" size={48} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.imagePlaceholderText}>Cucumber Foliage</Text>
            </View>
          )}
        </View>

        {/* RESULT CARD */}
        <View style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>DIAGNOSED CONDITION</Text>
              <Text style={styles.disease}>{disease}</Text>
              {resolvedScientific ? (
                <Text style={styles.scientificName}>{resolvedScientific}</Text>
              ) : null}
            </View>

            <View style={[styles.statusIconBox, isHealthy ? styles.iconHealthy : styles.iconDisease]}>
              <Ionicons
                name={isHealthy ? "checkmark" : "alert"}
                size={22}
                color={isHealthy ? CUCUMBER_COLORS.onPrimary : CUCUMBER_COLORS.warning}
              />
            </View>
          </View>

          {/* CONFIDENCE BAR */}
          <View style={styles.confidenceRow}>
            <Text style={styles.confidenceLabel}>AI Diagnostic Confidence</Text>
            <Text style={styles.confidenceValue}>{confidence}%</Text>
          </View>

          <View style={styles.progressBackground}>
            <View style={[styles.progressFill, { width: `${confidence}%` }]} />
          </View>

          {/* SEVERITY INDICATOR */}
          <View style={styles.severityBox}>
            <Ionicons
              name={severity === "Severe" ? "alert-circle" : "warning-outline"}
              size={20}
              color={severity === "Severe" ? CUCUMBER_COLORS.danger : CUCUMBER_COLORS.warning}
            />
            <View>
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
          </View>
        </View>

        {/* DATA SOURCE & TRANSPARENCY NOTICE */}
        <View style={styles.sourceNotice}>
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
          <View style={styles.detailSection}>
            <View style={styles.detailHeader}>
              <Ionicons name="eye-outline" size={18} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.detailTitle}>Observed Symptoms</Text>
            </View>
            {symptoms.map((symptom: string, idx: number) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={styles.bulletDot} />
                <Text style={styles.bulletText}>{symptom}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* POSSIBLE CAUSES */}
        {causes && causes.length > 0 ? (
          <View style={styles.detailSection}>
            <View style={styles.detailHeader}>
              <Ionicons name="help-circle-outline" size={18} color={CUCUMBER_COLORS.warning} />
              <Text style={styles.detailTitle}>Likely Causes & Vectors</Text>
            </View>
            {causes.map((cause: string, idx: number) => (
              <View key={idx} style={styles.bulletRow}>
                <View style={[styles.bulletDot, { backgroundColor: CUCUMBER_COLORS.warning }]} />
                <Text style={styles.bulletText}>{cause}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* PRIMARY ACTIONS */}
        <TouchableOpacity
          style={styles.treatmentButton}
          onPress={viewTreatment}
          activeOpacity={0.85}
        >
          <Ionicons name="medkit-outline" size={20} color={CUCUMBER_COLORS.onPrimary} />
          <Text style={styles.treatmentButtonText}>View Treatment & Prevention</Text>
          <Ionicons name="arrow-forward" size={18} color={CUCUMBER_COLORS.onPrimary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={saveToHistory}
          disabled={isSaving || isSaved}
          activeOpacity={0.8}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color={CUCUMBER_COLORS.primary} />
          ) : (
            <Ionicons
              name={isSaved ? "checkmark-circle-outline" : "bookmark-outline"}
              size={20}
              color={CUCUMBER_COLORS.primary}
            />
          )}
          <Text style={styles.saveButtonText}>
            {isSaved ? "Saved in Cucumber History" : "Save to Cucumber History"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.scanAnotherButton}
          onPress={scanAnotherLeaf}
          activeOpacity={0.8}
        >
          <Ionicons name="scan-outline" size={20} color="#FFFFFF" />
          <Text style={styles.scanAnotherButtonText}>Scan Another Cucumber Leaf</Text>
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
  content: {
    paddingHorizontal: CUCUMBER_SPACING.xl,
    paddingTop: CUCUMBER_SPACING.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.md,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
  },
  cropIdentifier: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: CUCUMBER_SPACING.md,
    alignSelf: "center",
  },
  cropIdentifierText: {
    fontSize: 12,
    fontWeight: "600",
    color: CUCUMBER_COLORS.muted,
  },
  imageContainer: {
    width: "100%",
    height: 250,
    borderRadius: CUCUMBER_RADIUS.xl,
    overflow: "hidden",
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1.5,
    borderColor: CUCUMBER_COLORS.borderStrong,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  image: {
    width: "100%",
    height: "100%",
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
    fontWeight: "600",
  },
  resultCard: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    padding: CUCUMBER_SPACING.xl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: CUCUMBER_SPACING.lg,
  },
  label: {
    fontSize: 11,
    fontWeight: "800",
    color: CUCUMBER_COLORS.muted,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  disease: {
    fontSize: 22,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    lineHeight: 28,
  },
  scientificName: {
    fontSize: 13,
    fontStyle: "italic",
    color: CUCUMBER_COLORS.textSecondary,
    marginTop: 2,
  },
  statusIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  iconHealthy: {
    backgroundColor: CUCUMBER_COLORS.primary,
  },
  iconDisease: {
    backgroundColor: `${CUCUMBER_COLORS.warning}22`,
  },
  confidenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  confidenceLabel: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "600",
  },
  confidenceValue: {
    fontSize: 15,
    fontWeight: "800",
    color: CUCUMBER_COLORS.primary,
  },
  progressBackground: {
    height: 8,
    borderRadius: 4,
    backgroundColor: CUCUMBER_COLORS.track,
    overflow: "hidden",
    marginBottom: CUCUMBER_SPACING.lg,
  },
  progressFill: {
    height: "100%",
    backgroundColor: CUCUMBER_COLORS.primary,
    borderRadius: 4,
  },
  severityBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    borderRadius: CUCUMBER_RADIUS.md,
    padding: CUCUMBER_SPACING.md,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  severityLabel: {
    fontSize: 11,
    color: CUCUMBER_COLORS.muted,
    fontWeight: "600",
  },
  severityValue: {
    fontSize: 14,
    fontWeight: "800",
    color: CUCUMBER_COLORS.warning,
  },
  sourceNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    borderRadius: CUCUMBER_RADIUS.md,
    padding: CUCUMBER_SPACING.md,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  sourceNoticeText: {
    flex: 1,
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 16,
  },
  detailSection: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    marginBottom: CUCUMBER_SPACING.lg,
    gap: 10,
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  detailTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: CUCUMBER_COLORS.primary,
    marginTop: 6,
  },
  bulletText: {
    flex: 1,
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
  },
  treatmentButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: CUCUMBER_COLORS.primary,
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: 15,
    paddingHorizontal: 18,
    marginBottom: CUCUMBER_SPACING.md,
  },
  treatmentButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: CUCUMBER_COLORS.onPrimary,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    marginBottom: CUCUMBER_SPACING.md,
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: CUCUMBER_COLORS.primary,
  },
  scanAnotherButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
  },
  scanAnotherButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: CUCUMBER_COLORS.muted,
  },
});
