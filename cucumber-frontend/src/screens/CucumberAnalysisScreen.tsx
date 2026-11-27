import React, { useEffect } from "react";
import { View, Text, StyleSheet, ActivityIndicator, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import { BotanicalBackdrop, LeafScanner } from "../components/CucumberLeafArt";
import { CropBadge, StatusChip } from "../components/CucumberUI";

export default function CucumberAnalysisScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { imageUri } = route.params || {};

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace("Result", {
        imageUri,
        disease: "Powdery Mildew",
        scientificName: "Podosphaera xanthii",
        confidence: 94,
        severity: "Moderate",
        crop: "cucumber",
        source: "mock",
        model: "AgriCare CucumberNet-v2 (Demo)",
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, [imageUri, navigation]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <BotanicalBackdrop height={260} />
      <View style={styles.container}>
        <CropBadge label="AI Diagnosis in Progress" icon="sparkles" style={{ alignSelf: "center", marginBottom: 12 }} />
        <Text style={styles.title}>Analyzing Cucumber Leaf</Text>
        <Text style={styles.subtitle}>AI is examining foliar vein patterns and fungal spores</Text>

        <View style={styles.imageContainer}>
          {imageUri ? <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" /> : null}

          <View style={styles.overlay}>
            <LeafScanner size={150} />
            <View style={styles.spinnerRow}>
              <ActivityIndicator size="small" color={CUCUMBER_COLORS.lime} />
              <Text style={styles.spinnerText}>Processing</Text>
            </View>
          </View>
        </View>

        <Text style={styles.analyzingText}>Detecting cucurbit pathologies...</Text>
        <Text style={styles.smallText}>Testing for Mildew, Anthracnose, and CMV</Text>

        <View style={styles.chipsRow}>
          <StatusChip label="Mildew" tone="amber" dot />
          <StatusChip label="Anthracnose" tone="info" dot />
          <StatusChip label="CMV" tone="danger" dot />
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
    alignItems: "center",
    paddingHorizontal: CUCUMBER_SPACING.xl,
    paddingTop: CUCUMBER_SPACING.xl,
  },
  title: {
    color: CUCUMBER_COLORS.text,
    fontSize: 26,
    fontWeight: "900",
    letterSpacing: -0.5,
    marginBottom: 6,
    textAlign: "center",
  },
  subtitle: {
    color: CUCUMBER_COLORS.textSecondary,
    fontSize: 13.5,
    textAlign: "center",
    marginBottom: 24,
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1,
    maxHeight: 360,
    borderRadius: CUCUMBER_RADIUS.xxl,
    overflow: "hidden",
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.primary,
    marginBottom: 24,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(3, 19, 12, 0.7)",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  spinnerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: "#03130CCC",
    borderWidth: 1,
    borderColor: "#C6F36D44",
  },
  spinnerText: {
    color: CUCUMBER_COLORS.lime,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  analyzingText: {
    color: CUCUMBER_COLORS.primary,
    fontSize: 16,
    fontWeight: "900",
    marginBottom: 6,
  },
  smallText: {
    color: CUCUMBER_COLORS.textSecondary,
    fontSize: 12.5,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
  },
});
