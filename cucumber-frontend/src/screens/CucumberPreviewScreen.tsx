import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import { analyzeCucumberLeaf } from "../services/cucumberPredictionService";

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
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <View style={styles.container}>
        {/* TOP BAR */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Preview Cucumber Leaf</Text>
          <View style={{ width: 24 }} />
        </View>

        <Text style={styles.title}>Review Leaf Quality</Text>
        <Text style={styles.subtitle}>
          Ensure veins and spots on the cucumber leaf are sharply visible before AI diagnosis.
        </Text>

        <View style={styles.imageContainer}>
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.noImage}>
              <Ionicons name="image-outline" size={48} color={CUCUMBER_COLORS.muted} />
              <Text style={styles.noImageText}>No photo selected</Text>
            </View>
          )}
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={22} color={CUCUMBER_COLORS.primary} />
          <Text style={styles.infoText}>
            Clear leaf focus helps differentiate Powdery Mildew from Downy Mildew and nutritional chlorosis.
          </Text>
        </View>

        {/* BOTTOM ACTION */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.analyzeButton, isAnalyzing && styles.buttonDisabled]}
            onPress={handleAnalyzeImage}
            disabled={isAnalyzing}
            activeOpacity={0.85}
          >
            {isAnalyzing ? (
              <ActivityIndicator size="small" color={CUCUMBER_COLORS.onPrimary} />
            ) : (
              <Ionicons name="sparkles" size={20} color={CUCUMBER_COLORS.onPrimary} />
            )}
            <Text style={styles.analyzeButtonText}>
              {isAnalyzing ? "Analyzing Cucumber Leaf..." : "Run AI Diagnosis"}
            </Text>
          </TouchableOpacity>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.lg,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: CUCUMBER_SPACING.lg,
  },
  imageContainer: {
    width: "100%",
    height: 340,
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
  noImage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  noImageText: {
    color: CUCUMBER_COLORS.muted,
    marginTop: 8,
    fontSize: 14,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 17,
  },
  bottomBar: {
    marginTop: "auto",
    paddingBottom: CUCUMBER_SPACING.xl,
  },
  analyzeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: CUCUMBER_COLORS.primary,
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: 16,
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  analyzeButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: CUCUMBER_COLORS.onPrimary,
  },
});
