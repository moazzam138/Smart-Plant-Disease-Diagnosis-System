import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS, CUCUMBER_SPACING } from "../theme/colors";
import {
  clearCucumberHistory,
  deleteCucumberPrediction,
  getCucumberPredictions,
} from "../services/cucumberHistoryService";
import type { SavedCucumberPrediction } from "../types/cucumber";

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
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <View style={styles.badgeRow}>
              <Ionicons name="leaf" size={13} color={CUCUMBER_COLORS.primary} />
              <Text style={styles.badgeText}>Cucumber Scans</Text>
            </View>
            <Text style={styles.title}>Scan History</Text>
            <Text style={styles.subtitle}>Log of all analyzed cucumber plants</Text>
          </View>

          {history.length > 0 ? (
            <TouchableOpacity
              onPress={handleClearAll}
              style={styles.clearBtn}
              hitSlop={10}
            >
              <Ionicons name="trash-outline" size={18} color={CUCUMBER_COLORS.danger} />
            </TouchableOpacity>
          ) : null}
        </View>

        {isLoading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={CUCUMBER_COLORS.primary} />
          </View>
        ) : history.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="leaf-outline" size={42} color={CUCUMBER_COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No Cucumber Scans Yet</Text>
            <Text style={styles.emptySubtitle}>
              Scan a cucumber leaf with your camera or upload from gallery to start tracking diseases.
            </Text>
            <TouchableOpacity
              style={styles.scanNowBtn}
              onPress={() => navigation.navigate("Scan")}
              activeOpacity={0.85}
            >
              <Ionicons name="scan" size={18} color={CUCUMBER_COLORS.onPrimary} />
              <Text style={styles.scanNowBtnText}>Scan Cucumber Leaf</Text>
            </TouchableOpacity>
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
              />
            }
            renderItem={({ item }: { item: SavedCucumberPrediction }) => {
              const isHealthy =
                item.isHealthy || item.disease.toLowerCase().includes("healthy");
              const isSevere = item.severity === "Severe";

              return (
                <View style={styles.historyCard}>
                  <TouchableOpacity
                    style={styles.cardMain}
                    onPress={() => handleViewDetails(item)}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.iconContainer,
                        isHealthy
                          ? styles.iconHealthy
                          : isSevere
                          ? styles.iconSevere
                          : styles.iconWarning,
                      ]}
                    >
                      <Ionicons
                        name={isHealthy ? "checkmark-circle" : "alert-circle"}
                        size={22}
                        color={
                          isHealthy
                            ? CUCUMBER_COLORS.primary
                            : isSevere
                            ? CUCUMBER_COLORS.danger
                            : CUCUMBER_COLORS.warning
                        }
                      />
                    </View>

                    <View style={styles.cardDetails}>
                      <View style={styles.cardTitleRow}>
                        <Text style={styles.diseaseName} numberOfLines={1}>
                          {item.disease}
                        </Text>
                        <View
                          style={[
                            styles.severityBadge,
                            isHealthy
                              ? styles.badgeHealthy
                              : isSevere
                              ? styles.badgeSevere
                              : styles.badgeWarning,
                          ]}
                        >
                          <Text
                            style={[
                              styles.severityText,
                              isHealthy
                                ? { color: CUCUMBER_COLORS.primary }
                                : isSevere
                                ? { color: CUCUMBER_COLORS.danger }
                                : { color: CUCUMBER_COLORS.warning },
                            ]}
                          >
                            {item.severity}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.cardMetaRow}>
                        <Text style={styles.metaConfidence}>
                          AI Confidence: {item.confidence}%
                        </Text>
                        <Text style={styles.metaDot}>•</Text>
                        <Text style={styles.metaDate}>
                          {new Date(item.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </Text>
                      </View>
                    </View>

                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={CUCUMBER_COLORS.muted}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(item.id, item.disease)}
                    hitSlop={10}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={CUCUMBER_COLORS.muted}
                    />
                  </TouchableOpacity>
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
    paddingTop: CUCUMBER_SPACING.sm,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: CUCUMBER_SPACING.lg,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: CUCUMBER_COLORS.primary,
  },
  title: {
    fontSize: 26,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    marginTop: 2,
  },
  clearBtn: {
    width: 38,
    height: 38,
    borderRadius: CUCUMBER_RADIUS.md,
    backgroundColor: CUCUMBER_COLORS.card,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${CUCUMBER_COLORS.primary}18`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: CUCUMBER_COLORS.textSecondary,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 20,
  },
  scanNowBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: CUCUMBER_COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: CUCUMBER_RADIUS.lg,
  },
  scanNowBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: CUCUMBER_COLORS.onPrimary,
  },
  listContent: {
    paddingBottom: 110,
    gap: CUCUMBER_SPACING.sm,
  },
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.lg,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
    paddingHorizontal: CUCUMBER_SPACING.md,
    paddingVertical: CUCUMBER_SPACING.md,
  },
  cardMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: CUCUMBER_SPACING.md,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: CUCUMBER_RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  iconHealthy: {
    backgroundColor: `${CUCUMBER_COLORS.primary}1A`,
  },
  iconSevere: {
    backgroundColor: `${CUCUMBER_COLORS.danger}1A`,
  },
  iconWarning: {
    backgroundColor: `${CUCUMBER_COLORS.warning}1A`,
  },
  cardDetails: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
    paddingRight: 6,
  },
  diseaseName: {
    fontSize: 15,
    fontWeight: "700",
    color: CUCUMBER_COLORS.text,
    flex: 1,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: CUCUMBER_RADIUS.full,
    marginLeft: 6,
  },
  badgeHealthy: {
    backgroundColor: `${CUCUMBER_COLORS.primary}20`,
  },
  badgeSevere: {
    backgroundColor: `${CUCUMBER_COLORS.danger}20`,
  },
  badgeWarning: {
    backgroundColor: `${CUCUMBER_COLORS.warning}20`,
  },
  severityText: {
    fontSize: 10,
    fontWeight: "800",
  },
  cardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaConfidence: {
    fontSize: 12,
    color: CUCUMBER_COLORS.textSecondary,
    fontWeight: "500",
  },
  metaDot: {
    fontSize: 10,
    color: CUCUMBER_COLORS.muted,
  },
  metaDate: {
    fontSize: 12,
    color: CUCUMBER_COLORS.muted,
  },
  deleteBtn: {
    padding: 8,
    marginLeft: 4,
  },
});
