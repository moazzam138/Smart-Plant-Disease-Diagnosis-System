import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";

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
      <View style={styles.container}>
        <Text style={styles.title}>Analyzing Cucumber Leaf</Text>
        <Text style={styles.subtitle}>
          AI is examining foliar vein patterns and fungal spores
        </Text>

        <View style={styles.imageContainer}>
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : null}

          <View style={styles.overlay}>
            <ActivityIndicator size="large" color={CUCUMBER_COLORS.primary} />
          </View>
        </View>

        <Text style={styles.analyzingText}>Detecting cucurbit pathologies...</Text>
        <Text style={styles.smallText}>Testing for Mildew, Anthracnose, and CMV</Text>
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
    paddingTop: CUCUMBER_SPACING.lg,
  },
  title: {
    color: CUCUMBER_COLORS.text,
    fontSize: 26,
    fontWeight: "900",
    marginBottom: 6,
    textAlign: "center",
  },
  subtitle: {
    color: CUCUMBER_COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
    marginBottom: 24,
  },
  imageContainer: {
    width: "100%",
    height: 360,
    borderRadius: CUCUMBER_RADIUS.xl,
    overflow: "hidden",
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1.5,
    borderColor: CUCUMBER_COLORS.borderStrong,
    marginBottom: 24,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(7, 16, 14, 0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  analyzingText: {
    color: CUCUMBER_COLORS.primary,
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 6,
  },
  smallText: {
    color: CUCUMBER_COLORS.muted,
    fontSize: 12,
  },
});
