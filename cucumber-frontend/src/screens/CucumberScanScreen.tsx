import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import type { SelectedCucumberImage } from "../types/cucumber";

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
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.cropBadge}>
            <Ionicons name="leaf" size={14} color={CUCUMBER_COLORS.primary} />
            <Text style={styles.cropBadgeText}>Cucumber Module</Text>
          </View>
          <Text style={styles.title}>Scan Cucumber Leaf</Text>
          <Text style={styles.subtitle}>
            Detect Powdery Mildew, Downy Mildew, Anthracnose & more with precision AI.
          </Text>
        </View>

        {/* IMAGE PREVIEW OR PLACEHOLDER */}
        <View style={styles.previewBox}>
          {selectedImage ? (
            <View style={styles.imageWrapper}>
              <Image
                source={{ uri: selectedImage.uri }}
                style={styles.image}
                resizeMode="cover"
              />
              <View style={styles.cornerOverlay}>
                <View style={[styles.corner, styles.cTL]} />
                <View style={[styles.corner, styles.cTR]} />
                <View style={[styles.corner, styles.cBL]} />
                <View style={[styles.corner, styles.cBR]} />
              </View>

              <TouchableOpacity
                style={styles.retakeButton}
                onPress={handleRetake}
                activeOpacity={0.8}
              >
                <Ionicons name="refresh-outline" size={16} color="#FFFFFF" />
                <Text style={styles.retakeText}>Retake Photo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.placeholder}>
              <View style={styles.scanTargetRing}>
                <Ionicons name="scan-outline" size={48} color={CUCUMBER_COLORS.primary} />
              </View>
              <Text style={styles.placeholderTitle}>Position Cucumber Leaf in Frame</Text>
              <Text style={styles.placeholderSubtitle}>
                Ensure the leaf surface is clear, evenly illuminated, and flat for high accuracy.
              </Text>
            </View>
          )}
        </View>

        {/* ACTION BUTTONS */}
        {selectedImage ? (
          <TouchableOpacity
            style={styles.primaryAnalyzeButton}
            onPress={handleProceedToPreview}
            activeOpacity={0.85}
          >
            <Ionicons name="sparkles" size={20} color={CUCUMBER_COLORS.onPrimary} />
            <Text style={styles.primaryAnalyzeButtonText}>Analyse Cucumber Leaf</Text>
            <Ionicons name="arrow-forward" size={18} color={CUCUMBER_COLORS.onPrimary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.actionBtnCamera}
              onPress={openCamera}
              activeOpacity={0.85}
            >
              <Ionicons name="camera" size={22} color={CUCUMBER_COLORS.onPrimary} />
              <Text style={styles.actionBtnCameraText}>Take Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtnGallery}
              onPress={openGallery}
              activeOpacity={0.85}
            >
              <Ionicons name="images-outline" size={22} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.actionBtnGalleryText}>Upload Gallery</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* PHOTOGRAPHY TIPS FOR CUCUMBER LEAVES */}
        <View style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb-outline" size={18} color={CUCUMBER_COLORS.primary} />
            <Text style={styles.tipsTitle}>Tips for Best Cucumber Diagnosis</Text>
          </View>

          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={14} color={CUCUMBER_COLORS.primary} />
            <Text style={styles.tipText}>Inspect both top surfaces (Powdery) and undersides (Downy).</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={14} color={CUCUMBER_COLORS.primary} />
            <Text style={styles.tipText}>Avoid excessive direct sun glare on the shiny cucumber leaf.</Text>
          </View>
          <View style={styles.tipItem}>
            <Ionicons name="checkmark-circle" size={14} color={CUCUMBER_COLORS.primary} />
            <Text style={styles.tipText}>Hold the leaf steady to prevent motion blur on fine vein patterns.</Text>
          </View>
        </View>

        <View style={{ height: 110 }} />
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
  header: {
    alignItems: "center",
    marginBottom: CUCUMBER_SPACING.xl,
  },
  cropBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: `${CUCUMBER_COLORS.primary}18`,
    borderWidth: 1,
    borderColor: `${CUCUMBER_COLORS.primary}33`,
    marginBottom: 10,
  },
  cropBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: CUCUMBER_COLORS.primary,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 19,
    paddingHorizontal: 12,
  },
  previewBox: {
    width: "100%",
    height: 340,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    borderWidth: 1.5,
    borderColor: CUCUMBER_COLORS.borderStrong,
    overflow: "hidden",
    marginBottom: CUCUMBER_SPACING.xl,
  },
  imageWrapper: {
    flex: 1,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  cornerOverlay: {
    position: "absolute",
    inset: 12,
  },
  corner: {
    position: "absolute",
    width: 24,
    height: 24,
    borderColor: CUCUMBER_COLORS.primary,
  },
  cTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 6 },
  cTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 6 },
  cBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 6 },
  cBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 6 },
  retakeButton: {
    position: "absolute",
    bottom: 16,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(7, 16, 14, 0.85)",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: CUCUMBER_RADIUS.full,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  retakeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  scanTargetRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: `${CUCUMBER_COLORS.primary}12`,
    borderWidth: 1,
    borderColor: `${CUCUMBER_COLORS.primary}33`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  placeholderTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    textAlign: "center",
    marginBottom: 6,
  },
  placeholderSubtitle: {
    fontSize: 12,
    color: CUCUMBER_COLORS.muted,
    textAlign: "center",
    lineHeight: 18,
  },
  actionsRow: {
    flexDirection: "row",
    gap: CUCUMBER_SPACING.md,
    marginBottom: CUCUMBER_SPACING.xl,
  },
  actionBtnCamera: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: CUCUMBER_COLORS.primary,
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: 15,
  },
  actionBtnCameraText: {
    fontSize: 15,
    fontWeight: "800",
    color: CUCUMBER_COLORS.onPrimary,
  },
  actionBtnGallery: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: 15,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
  },
  actionBtnGalleryText: {
    fontSize: 15,
    fontWeight: "700",
    color: CUCUMBER_COLORS.primary,
  },
  primaryAnalyzeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: CUCUMBER_COLORS.primary,
    borderRadius: CUCUMBER_RADIUS.lg,
    paddingVertical: 16,
    marginBottom: CUCUMBER_SPACING.xl,
  },
  primaryAnalyzeButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: CUCUMBER_COLORS.onPrimary,
  },
  tipsCard: {
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    padding: CUCUMBER_SPACING.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    gap: 10,
  },
  tipsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  tipItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 17,
  },
});
