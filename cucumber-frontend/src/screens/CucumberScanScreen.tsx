import React, { useState } from "react";
import { View, Text, StyleSheet, Image, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import type { SelectedCucumberImage } from "../types/cucumber";
import { CucumberGradient } from "../components/CucumberGradient";
import { BotanicalBackdrop, BotanicalLeaf, LeafScanner } from "../components/CucumberLeafArt";
import {
  CropBadge,
  GlassCard,
  IconTile,
  PrimaryButton,
  ScalePressable,
  SecondaryButton,
  SectionHeader,
} from "../components/CucumberUI";

const TIPS = [
  { icon: "layers-outline" as const, text: "Inspect both top surfaces (Powdery) and undersides (Downy)." },
  { icon: "sunny-outline" as const, text: "Avoid excessive direct sun glare on the shiny cucumber leaf." },
  { icon: "hand-left-outline" as const, text: "Hold the leaf steady to prevent motion blur on fine vein patterns." },
];

export default function CucumberScanScreen() {
  const navigation = useNavigation<any>();
  const [selectedImage, setSelectedImage] = useState<SelectedCucumberImage | null>(null);

  // ================= CAMERA =================
  const openCamera = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Camera Permission Required",
          "Please grant camera access to scan cucumber leaves directly from your field."
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedImage({
          uri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        });
      }
    } catch (error) {
      console.error("Camera Error:", error);
      Alert.alert("Camera Error", "Unable to open the camera. Please try again.");
    }
  };

  // ================= GALLERY =================
  const openGallery = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          "Gallery Permission Required",
          "Please grant photo library access to upload cucumber leaf images."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets.length > 0) {
        const asset = result.assets[0];
        setSelectedImage({
          uri: asset.uri,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        });
      }
    } catch (error) {
      console.error("Gallery Error:", error);
      Alert.alert("Gallery Error", "Unable to open gallery. Please try again.");
    }
  };

  // ================= ANALYZE NAVIGATION =================
  const handleProceedToPreview = () => {
    if (!selectedImage) {
      Alert.alert("No Image Selected", "Please capture or choose a cucumber leaf photo first.");
      return;
    }

    navigation.navigate("Preview", {
      imageUri: selectedImage.uri,
      fileName: selectedImage.fileName,
      mimeType: selectedImage.mimeType,
      crop: "cucumber",
    });
  };

  const handleRetake = () => {
    setSelectedImage(null);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <BotanicalBackdrop height={260} />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.header}>
          <CropBadge label="Cucumber Module" style={styles.centerBadge} />
          <Text style={styles.title}>
            Scan Cucumber <Text style={styles.titleAccent}>Leaf</Text>
          </Text>
          <Text style={styles.subtitle}>
            Detect Powdery Mildew, Downy Mildew, Anthracnose & more with precision AI.
          </Text>
        </View>

        {/* IMAGE PREVIEW OR PLACEHOLDER */}
        <View style={[styles.previewBox, selectedImage && styles.previewBoxActive]}>
          {selectedImage ? (
            <View style={styles.imageWrapper}>
              <Image source={{ uri: selectedImage.uri }} style={styles.image} resizeMode="cover" />
              <View style={styles.imageShade} />
              <View style={styles.cornerOverlay} pointerEvents="none">
                <View style={[styles.corner, styles.cTL]} />
                <View style={[styles.corner, styles.cTR]} />
                <View style={[styles.corner, styles.cBL]} />
                <View style={[styles.corner, styles.cBR]} />
              </View>

              <View style={styles.readyChip}>
                <Ionicons name="checkmark-circle" size={14} color={CUCUMBER_COLORS.lime} />
                <Text style={styles.readyChipText}>Leaf captured</Text>
              </View>

              <ScalePressable
                onPress={handleRetake}
                containerStyle={styles.retakeContainer}
                style={styles.retakeButton}
                accessibilityLabel="Retake photo"
              >
                <Ionicons name="refresh-outline" size={16} color={CUCUMBER_COLORS.text} />
                <Text style={styles.retakeText}>Retake Photo</Text>
              </ScalePressable>
            </View>
          ) : (
            <View style={styles.placeholder}>
              <CucumberGradient colors={["#0B271C", "#07130F"]} steps={20} />
              <BotanicalLeaf size={110} rotate={-30} opacity={0.05} style={{ left: -30, bottom: -30 }} />
              <BotanicalLeaf size={60} rotate={50} opacity={0.08} outline style={{ right: 20, top: 24 }} />
              <View style={styles.cornerOverlay} pointerEvents="none">
                <View style={[styles.corner, styles.cTL, styles.cornerMuted]} />
                <View style={[styles.corner, styles.cTR, styles.cornerMuted]} />
                <View style={[styles.corner, styles.cBL, styles.cornerMuted]} />
                <View style={[styles.corner, styles.cBR, styles.cornerMuted]} />
              </View>

              <LeafScanner size={132} />
              <Text style={styles.placeholderTitle}>Position Cucumber Leaf in Frame</Text>
              <Text style={styles.placeholderSubtitle}>
                Ensure the leaf surface is clear, evenly illuminated, and flat for high accuracy.
              </Text>
            </View>
          )}
        </View>

        {/* ACTION BUTTONS */}
        {selectedImage ? (
          <PrimaryButton
            label="Analyse Cucumber Leaf"
            icon="sparkles"
            onPress={handleProceedToPreview}
            style={styles.actionSpacing}
          />
        ) : (
          <View style={styles.actionsRow}>
            <PrimaryButton
              label="Take Photo"
              icon="camera"
              trailingIcon={null}
              onPress={openCamera}
              style={styles.flex1}
            />
            <SecondaryButton label="Upload Gallery" icon="images-outline" onPress={openGallery} style={styles.flex1} />
          </View>
        )}

        {/* PHOTOGRAPHY TIPS FOR CUCUMBER LEAVES */}
        <GlassCard leaf>
          <SectionHeader title="Tips for Best Cucumber Diagnosis" icon="bulb-outline" tone="lime" />
          <View style={styles.tipsList}>
            {TIPS.map((tip, idx) => (
              <View key={idx} style={styles.tipItem}>
                <IconTile icon={tip.icon} tone="mint" size={32} iconSize={15} />
                <Text style={styles.tipText}>{tip.text}</Text>
              </View>
            ))}
          </View>
        </GlassCard>

        <View style={{ height: 48 }} />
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
    paddingTop: CUCUMBER_SPACING.md,
  },
  flex1: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    marginBottom: CUCUMBER_SPACING.xl,
  },
  centerBadge: {
    alignSelf: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 27,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    textAlign: "center",
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  titleAccent: {
    color: CUCUMBER_COLORS.primary,
  },
  subtitle: {
    fontSize: 13.5,
    color: CUCUMBER_COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 12,
  },
  previewBox: {
    width: "100%",
    aspectRatio: 0.98,
    maxHeight: 380,
    minHeight: 300,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xxl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    overflow: "hidden",
    marginBottom: CUCUMBER_SPACING.xl,
  },
  previewBoxActive: {
    borderColor: CUCUMBER_COLORS.primary,
  },
  imageWrapper: {
    flex: 1,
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
    height: 90,
    backgroundColor: "#03130C80",
  },
  cornerOverlay: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    bottom: 16,
  },
  corner: {
    position: "absolute",
    width: 28,
    height: 28,
    borderColor: CUCUMBER_COLORS.lime,
  },
  cornerMuted: {
    borderColor: "#3FE3A280",
  },
  cTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 10 },
  cTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 10 },
  cBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 10 },
  cBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 10 },
  readyChip: {
    position: "absolute",
    top: 26,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: "#03130CCC",
    borderWidth: 1,
    borderColor: "#C6F36D55",
  },
  readyChipText: {
    fontSize: 12,
    fontWeight: "800",
    color: CUCUMBER_COLORS.lime,
  },
  retakeContainer: {
    position: "absolute",
    bottom: 22,
    alignSelf: "center",
  },
  retakeButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#03130CE6",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: CUCUMBER_RADIUS.full,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
  },
  retakeText: {
    color: CUCUMBER_COLORS.text,
    fontSize: 13,
    fontWeight: "800",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  placeholderTitle: {
    fontSize: 16.5,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    textAlign: "center",
    marginTop: 18,
    marginBottom: 6,
  },
  placeholderSubtitle: {
    fontSize: 12.5,
    color: CUCUMBER_COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: "row",
    gap: CUCUMBER_SPACING.md,
    marginBottom: CUCUMBER_SPACING.xl,
  },
  actionSpacing: {
    marginBottom: CUCUMBER_SPACING.xl,
  },
  tipsList: {
    gap: 12,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 12.5,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
  },
});
