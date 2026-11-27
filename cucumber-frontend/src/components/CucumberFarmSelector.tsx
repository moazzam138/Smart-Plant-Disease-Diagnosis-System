import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TouchableWithoutFeedback, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useCrop, type CropType } from "../../context/CropContext";
import { CUCUMBER_COLORS, CUCUMBER_RADIUS } from "../theme/colors";
import { BotanicalLeaf } from "./CucumberLeafArt";
import { ScalePressable } from "./CucumberUI";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

interface CropOption {
  key: CropType;
  name: string;
  badge: string;
  description: string;
  icon: IconName;
}

// Same options and behaviour as the shared CropSelector, with Cucumber styling.
const CROPS: CropOption[] = [
  {
    key: "tomato",
    name: "Tomato Farm",
    badge: "10 Diseases",
    description: "Early Blight, Late Blight, Leaf Mold, Mosaic & more",
    icon: "leaf",
  },
  {
    key: "cucumber",
    name: "Cucumber Farm",
    badge: "6 Diseases",
    description: "Powdery Mildew, Downy Mildew, Anthracnose & more",
    icon: "leaf-outline",
  },
];

/**
 * Cucumber-specific "Active farm" selector. Reads/writes the shared crop
 * context exactly like the shared CropSelector does, but never modifies it.
 */
export default function CucumberFarmSelector() {
  const { crop, setCrop, activeFarmName } = useCrop();
  const [visible, setVisible] = useState(false);

  const handleSelect = (selected: CropType) => {
    setCrop(selected);
    setVisible(false);
  };

  return (
    <View>
      <ScalePressable
        onPress={() => setVisible(true)}
        scaleTo={0.96}
        style={styles.trigger}
        accessibilityLabel={`Active farm: ${activeFarmName}. Tap to switch crop.`}
      >
        <View style={styles.triggerIcon}>
          <Ionicons name="leaf" size={15} color={CUCUMBER_COLORS.onPrimary} />
        </View>
        <View style={styles.triggerText}>
          <Text style={styles.triggerLabel}>ACTIVE FARM</Text>
          <Text style={styles.triggerName} numberOfLines={1}>
            {activeFarmName}
          </Text>
        </View>
        <View style={styles.chevronWrap}>
          <Ionicons name={visible ? "chevron-up" : "chevron-down"} size={13} color={CUCUMBER_COLORS.primary} />
        </View>
      </ScalePressable>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setVisible(false)}>
          <View style={styles.overlay}>
            <TouchableWithoutFeedback>
              <View style={styles.sheet}>
                <BotanicalLeaf size={130} rotate={-24} opacity={0.06} style={{ top: -40, right: -40 }} />

                <View style={styles.sheetHeader}>
                  <View style={styles.sheetTitleRow}>
                    <View style={styles.sheetTitleIcon}>
                      <Ionicons name="swap-horizontal" size={16} color={CUCUMBER_COLORS.primary} />
                    </View>
                    <Text style={styles.sheetTitle}>Select Crop / Farm</Text>
                  </View>
                  <Pressable onPress={() => setVisible(false)} hitSlop={10} style={styles.closeBtn} accessibilityLabel="Close">
                    <Ionicons name="close" size={18} color={CUCUMBER_COLORS.textSecondary} />
                  </Pressable>
                </View>

                <Text style={styles.sheetSubtitle}>
                  Switch the active diagnostic AI module. Scan histories and analytics remain independently separated.
                </Text>

                <View style={styles.options}>
                  {CROPS.map((option) => {
                    const selected = option.key === crop;
                    return (
                      <Pressable
                        key={option.key}
                        onPress={() => handleSelect(option.key)}
                        style={({ pressed }) => [
                          styles.option,
                          selected && styles.optionSelected,
                          pressed && { opacity: 0.85 },
                        ]}
                        accessibilityRole="radio"
                        accessibilityState={{ selected }}
                      >
                        <View style={[styles.optionIcon, selected && styles.optionIconSelected]}>
                          <Ionicons
                            name={option.icon}
                            size={20}
                            color={selected ? CUCUMBER_COLORS.onPrimary : CUCUMBER_COLORS.primary}
                          />
                        </View>
                        <View style={{ flex: 1 }}>
                          <View style={styles.optionNameRow}>
                            <Text style={[styles.optionName, selected && { color: CUCUMBER_COLORS.primary }]}>
                              {option.name}
                            </Text>
                            <View style={styles.optionBadge}>
                              <Text style={styles.optionBadgeText}>{option.badge}</Text>
                            </View>
                          </View>
                          <Text style={styles.optionDesc} numberOfLines={1}>
                            {option.description}
                          </Text>
                        </View>
                        <View style={[styles.radio, selected && styles.radioSelected]}>
                          {selected ? <View style={styles.radioDot} /> : null}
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
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 7,
    paddingLeft: 7,
    paddingRight: 9,
    borderRadius: 18,
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
  },
  triggerIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: CUCUMBER_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  triggerText: {
    maxWidth: 112,
  },
  triggerLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: CUCUMBER_COLORS.muted,
    letterSpacing: 0.9,
  },
  triggerName: {
    fontSize: 13,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  chevronWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#3FE3A21A",
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(2, 10, 7, 0.78)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  sheet: {
    width: "100%",
    maxWidth: 390,
    backgroundColor: CUCUMBER_COLORS.card,
    borderRadius: CUCUMBER_RADIUS.xxl,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.borderStrong,
    padding: 20,
    overflow: "hidden",
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  sheetTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sheetTitleIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: CUCUMBER_COLORS.primaryDark,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: "900",
    color: CUCUMBER_COLORS.text,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetSubtitle: {
    fontSize: 12.5,
    color: CUCUMBER_COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
  },
  options: {
    gap: 10,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: CUCUMBER_COLORS.cardAlt,
    borderWidth: 1,
    borderColor: CUCUMBER_COLORS.border,
  },
  optionSelected: {
    borderColor: CUCUMBER_COLORS.primary,
    backgroundColor: CUCUMBER_COLORS.cardHover,
  },
  optionIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#3FE3A21A",
    alignItems: "center",
    justifyContent: "center",
  },
  optionIconSelected: {
    backgroundColor: CUCUMBER_COLORS.primary,
  },
  optionNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  optionName: {
    fontSize: 15,
    fontWeight: "800",
    color: CUCUMBER_COLORS.text,
  },
  optionBadge: {
    backgroundColor: CUCUMBER_COLORS.limeBg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  optionBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: CUCUMBER_COLORS.lime,
  },
  optionDesc: {
    fontSize: 11.5,
    color: CUCUMBER_COLORS.muted,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: CUCUMBER_COLORS.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    borderColor: CUCUMBER_COLORS.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: CUCUMBER_COLORS.primary,
  },
});
