/**
 * Cucumber module theme — "Premium Botanical Dashboard".
 * Deep forest greens, emerald, fresh mint and soft lime accents.
 * This file is Cucumber-only; the Tomato theme lives in src/theme.
 */
export const CUCUMBER_COLORS = {
  // Grounds
  background: "#050E0B",
  backgroundDeep: "#030907",
  card: "#0A1813",
  cardAlt: "#0D1F18",
  cardHover: "#12291F",
  hero: "#08261B",
  heroBorder: "#1F5A43",

  // Botanical greens
  forest: "#0B2E21",
  forestDeep: "#061B13",
  emerald: "#12B981",
  mint: "#5BF0B4",
  lime: "#C6F36D",
  limeBg: "#26321A",

  // Brand
  primary: "#3FE3A2",
  primaryLight: "#8DF7CD",
  primaryDark: "#0F3A2B",
  onPrimary: "#03130C",

  // Text
  text: "#F4FBF7",
  textSecondary: "#A3B8AE",
  muted: "#748A80",
  faint: "#4F6359",

  // Lines
  track: "#16271F",
  border: "#17302A",
  borderSoft: "#122620",
  borderStrong: "#24604A",

  // Status
  warning: "#F5BA4B",
  warningBg: "#2E2415",
  danger: "#F27070",
  dangerBg: "#311A1D",
  info: "#5CC6FF",
  infoBg: "#0F2838",
};

/** Two-stop gradients rendered by <CucumberGradient />. */
export const CUCUMBER_GRADIENTS = {
  hero: ["#0E3A2A", "#071A13"] as const,
  card: ["#0D1F18", "#091510"] as const,
  cta: ["#7DF2C1", "#22C98B"] as const,
  lime: ["#D4F77F", "#7BE39B"] as const,
  screenGlow: ["#0B2A1F", "#050E0B"] as const,
};

export const CUCUMBER_SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const CUCUMBER_RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 30,
  full: 999,
};

/** Shared tone palette for status chips, icon tiles and stat cards. */
export type CucumberTone = "mint" | "lime" | "amber" | "danger" | "info";

export const CUCUMBER_TONES: Record<
  CucumberTone,
  { fg: string; bg: string; border: string; glow: string }
> = {
  mint: { fg: "#3FE3A2", bg: "#0F3427", border: "#1F5C45", glow: "#3FE3A21F" },
  lime: { fg: "#C6F36D", bg: "#26321A", border: "#4A5F2A", glow: "#C6F36D1A" },
  amber: { fg: "#F5BA4B", bg: "#2E2415", border: "#5A4424", glow: "#F5BA4B1A" },
  danger: { fg: "#F27070", bg: "#311A1D", border: "#5C2F34", glow: "#F270701A" },
  info: { fg: "#5CC6FF", bg: "#0F2838", border: "#1F4C66", glow: "#5CC6FF1A" },
};
