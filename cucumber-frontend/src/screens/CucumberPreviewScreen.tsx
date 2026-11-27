import React, { useState } from "react";
import { Alert, View, Text, StyleSheet, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import { analyzeCucumberLeaf } from "../services/cucumberPredictionService";
import { BotanicalBackdrop } from "../components/CucumberLeafArt";
import { CropBadge, EmptyState, GlassCard, IconTile, PrimaryButton, ScreenHeader } from "../components/CucumberUI";

export default function CucumberPreviewScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { imageUri, fileName, mimeType } = route.params || {};
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyzeImage = async () => {
    if (isAnalyzing) return;
    if (!imageUri) {
      Alert.alert("Photo Required", "Please go back and capture or choose a cucumber leaf photo.");
      return;
    }

    setIsAnalyzing(true);
    try {
      const prediction = await analyzeCucumberLeaf({ uri: imageUri, fileName, mimeType });
      navigation.replace("Result", {
        imageUri,
        disease: prediction.disease,
        confidence: prediction.confidence,
        severity: prediction.severity,
        severityStatus: prediction.severityStatus,
        affectedAreaPercent: prediction.affectedAreaPercent,
        severityNote: prediction.severityNote,
        model: prediction.model,
        source: prediction.source,
        crop: "cucumber",
        scientificName: prediction.scientificName,
        symptoms: prediction.symptoms,
        causes: prediction.causes,
        treatment: prediction.treatment,
        prevention: prediction.prevention,
        notes: prediction.notes,
      });
    } catch (error) {
      Alert.alert(
        "Analysis Failed",
        error instanceof Error ? error.message : "Unable to analyze cucumber leaf. Please retry."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right", "bottom"]}>
      <BotanicalBackdrop height={240} />
      <View style={styles.container}>
        <ScreenHeader title="Preview Cucumber Leaf" onBack={() => navigation.goBack()} />

        <CropBadge label="Quality Check" icon="eye-outline" tone="lime" style={{ marginBottom: 10 }} />
        <Text style={styles.title}>Review Leaf Quality</Text>
        <Text style={styles.subtitle}>
          Ensure veins and spots on the cucumber leaf are sharply visible before AI diagnosis.
        </Text>

        <View style={styles.imageContainer}>
          {imageUri ? (
            <>
              <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
              <View style={styles.cornerOverlay} pointerEvents="none">
                <View style={[styles.corner, styles.cTL]} />
                <View style={[styles.corner, styles.cTR]} />
                <View style={[styles.corner, styles.cBL]} />
                <View style={[styles.corner, styles.cBR]} />
              </View>
            </>
          ) : (
            <EmptyState icon="image-outline" title="No photo selected" style={styles.noImage} />
          )}
        </View>

        <GlassCard style={styles.infoCard}>
          <View style={styles.infoRow}>
            <IconTile icon="information-circle-outline" tone="mint" size={38} iconSize={19} />
            <Text style={styles.infoText}>
              Clear leaf focus helps differentiate Powdery Mildew from Downy Mildew and nutritional chlorosis.
            </Text>
          </View>
        </GlassCard>

        {/* BOTTOM ACTION */}
        <View style={styles.bottomBar}>
          <PrimaryButton
            label={isAnalyzing ? "Analyzing Cucumber Leaf..." : "Run AI Diagnosis"}
            icon="sparkles"
            loading={isAnalyzing}
            disabled={isAnalyzing}
            trailingIcon={isAnalyzing ? null : "arrow-forward"}
            onPress={handleAnalyzeImage}
          />
          {isAnalyzing ? (
            <View style={styles.analyzingHint}>
              <Ionicons name="pulse" size={13} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.analyzingHintText}>Running cucumber AI diagnosis…</Text>
            </View>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: CUCUMBER_COLORS.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: CUCUMBER_SPACING.xl,
    paddingTop: CUCUMBER_SPACING.sm,
  },
  title: {
    fontSize: 25,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13.5,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  imageContainer: {
    width: "100%",
    flexShrink: 1,
    aspectRatio: 1.05,
    maxHeight: 360,
    borderRadius: CUCUMBER_RADIUS.xxl,
    overflow: "hidden",
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.primary,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  noImage: {
    flex: 1,
    justifyContent: "center",
    borderWidth: 0,
    borderRadius: 0,
  },
  cornerOverlay: {
    position: "absolute",
    top: 14,
    left: 14,
    right: 14,
    bottom: 14,
  },
  corner: {
    position: "absolute",
    width: 26,
    height: 26,
    borderColor: CUCUMBER_COLORS.lime,
  },
  cTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 10 },
  cTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 10 },
  cBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 10 },
  cBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 10 },
  infoCard: {
    padding: CUCUMBER_SPACING.md + 2,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
  },
  bottomBar: {
    marginTop: "auto",
    paddingTop: CUCUMBER_SPACING.lg,
    paddingBottom: CUCUMBER_SPACING.md,
  },
  analyzingHint: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 10,
  },
  analyzingHintText: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "600",
  },
});
