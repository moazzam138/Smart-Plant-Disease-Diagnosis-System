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
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "../navigation/types";
import { savePrediction } from "../services/historyService";
import type { DiseaseSeverity, SeverityStatus } from "../types/prediction";

type Props = NativeStackScreenProps<RootStackParamList, "Result">;

type SeverityView = {
  label: string;
  detail: string | null;
  note: string | null;
  icon: keyof typeof Ionicons.glyphMap;
  fg: string;
  bg: string;
};

const SEVERITY_STYLE: Record<"Mild" | "Moderate" | "Severe", Omit<SeverityView, "label" | "detail" | "note">> = {
  Mild: { icon: "alert-circle-outline", fg: "#19D98A", bg: "#10372C" },
  Moderate: { icon: "warning-outline", fg: "#F3B94D", bg: "#332814" },
  Severe: { icon: "warning", fg: "#F26B6B", bg: "#341E21" },
};

/**
 * Builds what the severity card shows from the API-derived params.
 * Only a severity the backend actually assessed is shown as Mild/Moderate/Severe;
 * otherwise the card explains why there is no severity (never a made-up value).
 */
function describeSeverity(
  severity: DiseaseSeverity,
  status: SeverityStatus | undefined,
  percent: number | null | undefined,
  note: string | undefined,
): SeverityView {
  const isLevel = severity === "Mild" || severity === "Moderate" || severity === "Severe";

  if (status === "not_applicable") {
    return {
      label: "Not applicable",
      detail: null,
      note: note || "No disease detected, so there is no severity to grade.",
      icon: "checkmark-circle-outline",
      fg: "#19D98A",
      bg: "#10372C",
    };
  }
  // Older saved scans have no status; a real level from them is still shown.
  if (isLevel && (status === "assessed" || status === undefined)) {
    const hasPercent = typeof percent === "number" && Number.isFinite(percent);
    return {
      label: severity,
      detail: hasPercent ? `About ${percent}% of the visible leaf area shows symptoms` : null,
      note: note || null,
      ...SEVERITY_STYLE[severity],
    };
  }
  return {
    label: "Could not be assessed",
    detail: null,
    note: note || "Severity was not assessed for this scan.",
    icon: "help-circle-outline",
    fg: "#9BAFA7",
    bg: "#16211E",
  };
}

export default function ResultScreen({ navigation, route }: Props) {
  const savingRef = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const {
    imageUri,
    disease = "Early Blight",
    confidence = 93,
    severity = "Unknown",
    severityStatus,
    affectedAreaPercent,
    severityNote,
    model = "Mock Model",
    source = "mock",
  } = route.params || {};

  const severityView = describeSeverity(severity, severityStatus, affectedAreaPercent, severityNote);

  // ================================
  // SAVE RESULT TO HISTORY
  // ================================
  const openHistory = () => {
    navigation.navigate("MainTabs", { screen: "History" });
  };

  const saveToHistory = async () => {
    if (savingRef.current || isSaved) return;

    savingRef.current = true;
    setIsSaving(true);
    try {
      await savePrediction({
        imageUri: imageUri ?? null,
        disease,
        confidence,
        severity,
        severityStatus,
        affectedAreaPercent,
        severityNote,
        model,
        source,
      });
      setIsSaved(true);
      Alert.alert("Saved to History", "This scan is saved on your device.", [
        { text: "View History", onPress: openHistory },
        { text: "Stay here", style: "cancel" },
      ]);
    } catch (error) {
      Alert.alert(
        "Could not save scan",
        error instanceof Error
          ? error.message
          : "Please try saving this scan again.",
      );
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  // ================================
  // VIEW TREATMENT
  // ================================
  const viewTreatment = () => {
    navigation.navigate("Treatment", {
      disease,
      severity: severityView.label,
      confidence,
    });
  };

  // ================================
  // SCAN ANOTHER LEAF
  // ================================
  const scanAnotherLeaf = () => {
    navigation.navigate("MainTabs", {
      screen: "Scan",
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          {/* ================================
              HEADER
          ================================= */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Diagnosis Result</Text>

            <View style={{ width: 25 }} />
          </View>

          {/* ================================
              IMAGE
          ================================= */}
          <View style={styles.imageContainer}>
            {imageUri && (
              <Image
                source={{ uri: imageUri }}
                style={styles.image}
                resizeMode="cover"
              />
            )}
          </View>

          {/* ================================
              RESULT CARD
          ================================= */}
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text style={styles.label}>DETECTED DISEASE</Text>
                <Text style={styles.disease}>{disease}</Text>
              </View>

              <View style={styles.checkIcon}>
                <Ionicons name="checkmark" size={24} color="#07100E" />
              </View>
            </View>

            {/* CONFIDENCE */}
            <View style={styles.confidenceRow}>
              <Text style={styles.confidenceLabel}>AI Confidence</Text>
              <Text style={styles.confidence}>{confidence}%</Text>
            </View>

            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progress,
                  { width: `${confidence}%` },
                ]}
              />
            </View>

            {/* SEVERITY */}
            <View
              style={[styles.severityBox, { backgroundColor: severityView.bg }]}
              accessible
              accessibilityLabel={`Severity: ${severityView.label}. ${severityView.detail ?? ""} ${severityView.note ?? ""}`}
            >
              <Ionicons name={severityView.icon} size={20} color={severityView.fg} />

              <View style={{ flex: 1 }}>
                <Text style={styles.severityLabel}>Severity</Text>
                <Text style={[styles.severity, { color: severityView.fg }]}>{severityView.label}</Text>
                {severityView.detail ? (
                  <Text style={styles.severityDetail}>{severityView.detail}</Text>
                ) : null}
                {severityView.note ? (
                  <Text style={styles.severityNote}>{severityView.note}</Text>
                ) : null}
              </View>
            </View>
          </View>

          {/* ================================
              INFORMATION
          ================================= */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle-outline" size={22} color="#19D98A" />

            <View style={{ flex: 1 }}>
              <Text style={styles.infoTitle}>What does this mean?</Text>

              <Text style={styles.infoText}>
                The AI model has identified the leaf condition based on the uploaded image. Review the recommended treatment and preventive measures.
              </Text>
            </View>
          </View>

          <View style={styles.predictionSource}>
            <Ionicons
              name={source === "mock" ? "flask-outline" : "cloud-done-outline"}
              size={17}
              color={source === "mock" ? "#F3B94D" : "#19D98A"}
            />
            <Text style={styles.predictionSourceText}>
              {source === "mock"
                ? `Demo/sample prediction (${model}) — not an AI diagnosis.`
                : `Prediction source: ${model}`}
            </Text>
          </View>

          {/* ================================
              TREATMENT BUTTON
          ================================= */}
          <TouchableOpacity
            style={styles.treatmentButton}
            onPress={viewTreatment}
            activeOpacity={0.8}
          >
            <Ionicons name="medkit-outline" size={21} color="#07100E" />
            <Text style={styles.treatmentText}>View Treatment & Prevention</Text>
            <Ionicons name="arrow-forward" size={20} color="#07100E" />
          </TouchableOpacity>

          {/* ================================
              SAVE TO HISTORY
          ================================= */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={saveToHistory}
            disabled={isSaving || isSaved}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ disabled: isSaving || isSaved, busy: isSaving }}
          >
            {isSaving ? (
              <ActivityIndicator size="small" color="#19D98A" />
            ) : (
              <Ionicons
                name={isSaved ? "checkmark-circle-outline" : "bookmark-outline"}
                size={20}
                color="#19D98A"
              />
            )}
            <Text style={styles.saveText}>
              {isSaved ? "Saved to History" : "Save to History"}
            </Text>
          </TouchableOpacity>

          {/* ================================
              SCAN ANOTHER LEAF
          ================================= */}
          <TouchableOpacity
            style={styles.scanButton}
            onPress={scanAnotherLeaf}
            activeOpacity={0.8}
          >
            <Ionicons name="scan-outline" size={20} color="#FFFFFF" />
            <Text style={styles.scanText}>Scan Another Leaf</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#07100E",
  },

  container: {
    flex: 1,
    backgroundColor: "#07100E",
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
  },

  // ================================
  // HEADER
  // ================================
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },

  // ================================
  // IMAGE
  // ================================
  imageContainer: {
    height: 300,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#0E1916",
    borderWidth: 1,
    borderColor: "#1A332B",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  // ================================
  // RESULT CARD
  // ================================
  resultCard: {
    backgroundColor: "#0E1916",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#1A332B",
    padding: 18,
    marginTop: 18,
  },

  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    color: "#71827B",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  disease: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "800",
    marginTop: 5,
  },

  checkIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#19D98A",
    alignItems: "center",
    justifyContent: "center",
  },

  // ================================
  // CONFIDENCE
  // ================================
  confidenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 22,
  },

  confidenceLabel: {
    color: "#8EA19A",
    fontSize: 13,
  },

  confidence: {
    color: "#19D98A",
    fontSize: 15,
    fontWeight: "800",
  },

  progressBackground: {
    height: 8,
    backgroundColor: "#1A2A25",
    borderRadius: 4,
    marginTop: 9,
    overflow: "hidden",
  },

  progress: {
    height: "100%",
    backgroundColor: "#19D98A",
    borderRadius: 4,
  },

  // ================================
  // SEVERITY
  // ================================
  severityBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#332814",
    borderRadius: 14,
    padding: 13,
    marginTop: 18,
  },

  severityLabel: {
    color: "#8EA19A",
    fontSize: 11,
    marginLeft: 10,
  },

  severity: {
    color: "#F3B94D",
    fontSize: 15,
    fontWeight: "800",
    marginLeft: 10,
    marginTop: 2,
  },

  severityDetail: {
    color: "#DDE7E3",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 10,
    marginTop: 4,
  },

  severityNote: {
    color: "#9BAFA7",
    fontSize: 11,
    lineHeight: 15,
    marginLeft: 10,
    marginTop: 4,
  },

  // ================================
  // INFORMATION
  // ================================
  infoCard: {
    flexDirection: "row",
    backgroundColor: "#101C18",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#1B3029",
    padding: 16,
    marginTop: 18,
  },

  infoTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    marginLeft: 10,
  },

  infoText: {
    color: "#84978F",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    marginLeft: 10,
  },

  predictionSource: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#101C18",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },

  predictionSourceText: {
    flex: 1,
    color: "#9BAFA7",
    fontSize: 11,
    lineHeight: 16,
    marginLeft: 8,
  },

  // ================================
  // TREATMENT
  // ================================
  treatmentButton: {
    height: 56,
    borderRadius: 17,
    backgroundColor: "#19D98A",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 17,
    marginTop: 20,
  },

  treatmentText: {
    flex: 1,
    color: "#07100E",
    fontSize: 14,
    fontWeight: "800",
    marginLeft: 10,
  },

  // ================================
  // SAVE
  // ================================
  saveButton: {
    height: 54,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#19D98A",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  saveText: {
    color: "#19D98A",
    fontSize: 14,
    fontWeight: "800",
    marginLeft: 8,
  },

  // ================================
  // SCAN ANOTHER
  // ================================
  scanButton: {
    height: 54,
    borderRadius: 17,
    backgroundColor: "#101C18",
    borderWidth: 1,
    borderColor: "#1B3029",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  scanText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 8,
  },
});