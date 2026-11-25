import React, { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CropType, useCrop } from "../context/CropContext";

interface CropOption {
  key: CropType;
  name: string;
  badge: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  themeColor: string;
}

const CROPS: CropOption[] = [
  {
    key: "tomato",
    name: "Tomato Farm",
    badge: "10 Diseases",
    description: "Early Blight, Late Blight, Leaf Mold, Mosaic & more",
    icon: "leaf",
    themeColor: "#19D98A",
  },
  {
    key: "cucumber",
    name: "Cucumber Farm",
    badge: "6 Diseases",
    description: "Powdery Mildew, Downy Mildew, Anthracnose & more",
    icon: "leaf-outline",
    themeColor: "#19D98A",
  },
];

export default function CropSelector() {
  const { crop, setCrop, activeFarmName } = useCrop();
  const [dropdownVisible, setDropdownVisible] = useState(false);

  const handleSelect = (selected: CropType) => {
    setCrop(selected);
    setDropdownVisible(false);
  };

  const currentOption = CROPS.find((c) => c.key === crop) ?? CROPS[0];

  return (
    <View>
      {/* TRIGGER BUTTON (Matches screenshot) */}
      <TouchableOpacity
        style={styles.farmSelector}
        onPress={() => setDropdownVisible(true)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`Active farm: ${activeFarmName}. Tap to switch crop.`}
      >
        <View style={styles.farmSelectorIcon}>
          <Ionicons name={currentOption.icon} size={14} color="#19D98A" />
        </View>

        <View style={styles.farmTextWrap}>
          <Text style={styles.farmSelectorLabel}>Active farm</Text>
          <Text style={styles.farmSelectorName}>{activeFarmName}</Text>
        </View>

        <Ionicons
          name={dropdownVisible ? "chevron-up" : "chevron-down"}
          size={14}
          color="#71827B"
        />
      </TouchableOpacity>

      {/* PREMIUM DROPDOWN MODAL */}
      <Modal
        visible={dropdownVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setDropdownVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.dropdownCard}>
                {/* DROPDOWN HEADER */}
                <View style={styles.dropdownHeader}>
                  <View style={styles.dropdownTitleRow}>
                    <Ionicons name="swap-horizontal" size={18} color="#19D98A" />
                    <Text style={styles.dropdownTitle}>Select Crop / Farm</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setDropdownVisible(false)}
                    hitSlop={10}
                    style={styles.closeBtn}
                  >
                    <Ionicons name="close" size={18} color="#9BAFA7" />
                  </TouchableOpacity>
                </View>

                <Text style={styles.dropdownSubtitle}>
                  Switch the active diagnostic AI module. Scan histories and analytics remain independently separated.
                </Text>

                {/* CROP OPTIONS */}
                <View style={styles.optionsList}>
                  {CROPS.map((option) => {
                    const isSelected = option.key === crop;

                    return (
                      <Pressable
                        key={option.key}
                        onPress={() => handleSelect(option.key)}
                        style={[
                          styles.optionItem,
                          isSelected && styles.optionItemSelected,
                        ]}
                      >
                        <View
                          style={[
                            styles.optionIconBox,
                            isSelected && styles.optionIconBoxSelected,
                          ]}
                        >
                          <Ionicons
                            name={option.icon}
                            size={20}
                            color={isSelected ? "#04110C" : "#19D98A"}
                          />
                        </View>

                        <View style={styles.optionContent}>
                          <View style={styles.optionNameRow}>
                            <Text
                              style={[
                                styles.optionName,
                                isSelected && styles.optionNameSelected,
                              ]}
                            >
                              {option.name}
                            </Text>
                            <View style={styles.optionBadge}>
                              <Text style={styles.optionBadgeText}>
                                {option.badge}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.optionDesc} numberOfLines={1}>
                            {option.description}
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.radioCircle,
                            isSelected && styles.radioCircleSelected,
                          ]}
                        >
                          {isSelected && (
                            <View style={styles.radioInnerDot} />
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  farmSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#10211C",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#1D302A",
    gap: 8,
  },
  farmSelectorIcon: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "rgba(25, 217, 138, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  farmTextWrap: {
    gap: 1,
  },
  farmSelectorLabel: {
    fontSize: 10,
    color: "#71827B",
    fontWeight: "500",
  },
  farmSelectorName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(4, 17, 12, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  dropdownCard: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#0E1916",
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: "#245844",
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  dropdownHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  dropdownTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dropdownTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#10211C",
    alignItems: "center",
    justifyContent: "center",
  },
  dropdownSubtitle: {
    fontSize: 12,
    color: "#9BAFA7",
    lineHeight: 17,
    marginBottom: 16,
  },
  optionsList: {
    gap: 10,
  },
  optionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#10211C",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: "#1D302A",
    gap: 12,
  },
  optionItemSelected: {
    borderColor: "#19D98A",
    backgroundColor: "#142822",
  },
  optionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(25, 217, 138, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  optionIconBoxSelected: {
    backgroundColor: "#19D98A",
  },
  optionContent: {
    flex: 1,
  },
  optionNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  optionName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  optionNameSelected: {
    color: "#19D98A",
  },
  optionBadge: {
    backgroundColor: "rgba(25, 217, 138, 0.15)",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  optionBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#19D98A",
  },
  optionDesc: {
    fontSize: 11,
    color: "#71827B",
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#71827B",
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleSelected: {
    borderColor: "#19D98A",
  },
  radioInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#19D98A",
  },
});
