import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import {
  CUCUMBER_COLORS,
  CUCUMBER_RADIUS,
  CUCUMBER_SPACING,
  CUCUMBER_TONES,
  CucumberTone,
} from "../theme/colors";
import {
  clearCucumberHistory,
  deleteCucumberPrediction,
  getCucumberPredictions,
} from "../services/cucumberHistoryService";
import type { SavedCucumberPrediction } from "../types/cucumber";
import { BotanicalBackdrop } from "../components/CucumberLeafArt";
import { CropBadge, EmptyState, IconTile, PrimaryButton, ScalePressable, StatusChip } from "../components/CucumberUI";

/** "Moderate · 18%" when severity was measured; "Not assessed" when it was not. */
function severityChipLabel(item: SavedCucumberPrediction): string {
  if (item.severity === "Unknown") return "Not assessed";
  const pct = item.affectedAreaPercent;
  return typeof pct === "number" && Number.isFinite(pct)
    ? `${item.severity} · ${Math.round(pct)}%`
    : item.severity;
}

export default function CucumberHistoryScreen() {
  const navigation = useNavigation<any>();
  const [history, setHistory] = useState<SavedCucumberPrediction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const records = await getCucumberPredictions();
      setHistory(records);
    } catch (err) {
      console.warn("Could not load cucumber history:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadHistory();
  };

  const handleDelete = (id: string, disease: string) => {
    Alert.alert(
      "Delete Scan",
      `Are you sure you want to remove this ${disease} scan from cucumber history?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCucumberPrediction(id);
              await loadHistory();
            } catch (err) {
              Alert.alert("Error", "Could not delete scan.");
            }
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      "Clear Cucumber History",
      "This will remove all saved cucumber scan records. (Tomato scans remain untouched).",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            try {
              await clearCucumberHistory();
              setHistory([]);
            } catch (err) {
              Alert.alert("Error", "Could not clear cucumber history.");
            }
          },
        },
      ]
    );
  };

  const handleViewDetails = (item: SavedCucumberPrediction) => {
    navigation.navigate("Result", {
      imageUri: item.imageUri ?? undefined,
      disease: item.disease,
      scientificName: item.scientificName,
      confidence: item.confidence,
      severity: item.severity,
      severityStatus: item.severityStatus,
      affectedAreaPercent: item.affectedAreaPercent,
      severityNote: item.severityNote,
      model: item.model,
      source: item.source,
      crop: "cucumber",
      symptoms: item.symptoms,
      causes: item.causes,
      treatment: item.treatment,
      prevention: item.prevention,
      notes: item.notes,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <BotanicalBackdrop height={220} />
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <CropBadge label="Cucumber Scans" style={{ marginBottom: 10 }} />
            <Text style={styles.title}>Scan History</Text>
            <Text style={styles.subtitle}>Log of all analyzed cucumber plants</Text>
          </View>

          {history.length > 0 ? (
            <ScalePressable
              onPress={handleClearAll}
              style={styles.clearBtn}
              scaleTo={0.9}
              hitSlop={10}
              accessibilityLabel="Clear cucumber history"
            >
              <Ionicons name="trash-outline" size={18} color={CUCUMBER_COLORS.danger} />
            </ScalePressable>
          ) : null}
        </View>

        {!isLoading && history.length > 0 ? (
          <View style={styles.summaryRow}>
            <View style={styles.summaryChip}>
              <Ionicons name="documents-outline" size={13} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.summaryText}>
                {history.length} {history.length === 1 ? "record" : "records"}
              </Text>
            </View>
            <Text style={styles.summaryHint}>Pull down to refresh</Text>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.centered}>
            <View style={styles.loaderHalo}>
              <ActivityIndicator size="large" color={CUCUMBER_COLORS.primary} />
            </View>
            <Text style={styles.loadingText}>Loading cucumber history…</Text>
          </View>
        ) : history.length === 0 ? (
          <View style={styles.emptyContainer}>
            <EmptyState
              title="No Cucumber Scans Yet"
              subtitle="Scan a cucumber leaf with your camera or upload from gallery to start tracking diseases."
            >
              <PrimaryButton
                label="Scan Cucumber Leaf"
                icon="scan"
                onPress={() => navigation.navigate("Scan")}
                style={styles.emptyButton}
              />
            </EmptyState>
          </View>
        ) : (
          <FlatList
            data={history}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor={CUCUMBER_COLORS.primary}
                colors={[CUCUMBER_COLORS.primary]}
                progressBackgroundColor={CUCUMBER_COLORS.card}
              />
            }
            renderItem={({ item }: { item: SavedCucumberPrediction }) => {
              const isHealthy = item.isHealthy || item.disease.toLowerCase().includes("healthy");
              const isSevere = item.severity === "Severe";
              const tone: CucumberTone = isHealthy ? "mint" : isSevere ? "danger" : "amber";
              const t = CUCUMBER_TONES[tone];

              return (
                <View style={styles.historyCard}>
                  <View style={[styles.cardStripe, { backgroundColor: t.fg }]} />
                  <Pressable
                    style={({ pressed }) => [styles.cardMain, pressed && { opacity: 0.75 }]}
                    onPress={() => handleViewDetails(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`View ${item.disease} scan details`}
                  >
                    <IconTile icon={isHealthy ? "checkmark-circle" : "alert-circle"} tone={tone} size={44} iconSize={22} />

                    <View style={styles.cardDetails}>
                      <Text style={styles.diseaseName} numberOfLines={1}>
                        {item.disease}
                      </Text>

                      <View style={styles.cardMetaRow}>
                        <StatusChip label={severityChipLabel(item)} tone={tone} style={styles.severityChip} />
                        <Ionicons name="calendar-outline" size={11} color={CUCUMBER_COLORS.muted} />
                        <Text style={styles.metaDate}>
                          {new Date(item.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </Text>
                      </View>

                      <View style={styles.confRow}>
                        <Text style={styles.metaConfidence}>AI Confidence: {item.confidence}%</Text>
                      </View>

                      <View style={styles.confTrack}>
                        <View
                          style={[
                            styles.confFill,
                            {
                              width: `${Math.max(0, Math.min(100, item.confidence))}%`,
                              backgroundColor: t.fg,
                            },
                          ]}
                        />
                      </View>
                    </View>

                    <Ionicons name="chevron-forward" size={18} color={CUCUMBER_COLORS.muted} />
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [styles.deleteBtn, pressed && { backgroundColor: CUCUMBER_COLORS.dangerBg }]}
                    onPress={() => handleDelete(item.id, item.disease)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${item.disease} scan`}
                  >
                    <Ionicons name="trash-outline" size={16} color={CUCUMBER_COLORS.muted} />
                  </Pressable>
                </View>
              );
            }}
          />
        )}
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
    paddingTop: CUCUMBER_SPACING.md,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.lg,
    gap: 12,
  },
  title: {
    fontSize: 27,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
    letterSpacing: -0.6,
    marginBottom: 3,
  },
  subtitle: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
  },
  clearBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: CUCUMBER_COLORS.dangerBg,
    borderWidth: 1,
    borderColor: CUCUMBER_TONES.danger.border,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.md,
  },
  summaryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: CUCUMBER_RADIUS.full,
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  summaryText: {
    fontSize: 11.5,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  summaryHint: {
    fontSize: 11,
    color: CUCUMBER_COLORS.faint,
    fontWeight: "600",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    paddingBottom: 60,
  },
  loaderHalo: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#3FE3A214",
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    paddingBottom: 60,
  },
  emptyButton: {
    alignSelf: "stretch",
    marginTop: 12,
  },
  listContent: {
    paddingBottom: 48,
    gap: 10,
  },
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    overflow: "hidden",
  },
  cardStripe: {
    position: "absolute",
    left: 0,
    top: 14,
    bottom: 14,
    width: 3,
    borderTopRightRadius: 3,
    borderBottomRightRadius: 3,
  },
  cardMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: CUCUMBER_SPACING.md + 2,
    paddingLeft: CUCUMBER_SPACING.lg,
    paddingRight: CUCUMBER_SPACING.sm,
    gap: CUCUMBER_SPACING.md,
  },
  cardDetails: {
    flex: 1,
  },
  diseaseName: {
    fontSize: 15,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    marginBottom: 6,
  },
  cardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  severityChip: {
    marginRight: 6,
    paddingVertical: 2,
  },
  confRow: {
    marginTop: 8,
  },
  metaConfidence: {
    fontSize: 11.5,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "600",
  },
  metaDate: {
    fontSize: 11.5,
    color: CUCUMBER_COLORS.muted,
    fontWeight: "600",
  },
  confTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: CUCUMBER_COLORS.track,
    marginTop: 5,
    overflow: "hidden",
  },
  confFill: {
    height: "100%",
    borderRadius: 2,
  },
  deleteBtn: {
    alignSelf: "stretch",
    width: 46,
    alignItems: "center",
    justifyContent: "center",
    borderLeftWidth: 1,
    borderLeftColor: CUCUMBER_COLORS.borderSoft,
  },
});
