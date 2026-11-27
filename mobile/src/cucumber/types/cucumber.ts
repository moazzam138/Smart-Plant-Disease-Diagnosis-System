export type DiseaseSeverity = "Mild" | "Moderate" | "Severe" | "Unknown";

export type PredictionSource = "mock" | "api";

/**
 * Outcome of the backend's image-based severity estimate (POST /predict/cucumber).
 * - assessed:       severity measured from the affected share of the leaf
 * - unavailable:    could not be measured reliably (severityNote says why)
 * - not_applicable: no disease detected
 */
export type CucumberSeverityStatus = "assessed" | "unavailable" | "not_applicable";

export interface CucumberDiseaseInfo {
  key: string;
  displayName: string;
  scientificName: string;
  type: string;
  severityDefault: DiseaseSeverity;
  description: string;
  symptoms: string[];
  causes: string[];
  management: string[];
  prevention: string[];
}

export interface CucumberPredictionResult {
  disease: string;
  scientificName?: string;
  label?: string;
  confidence: number;
  /** "Unknown" whenever severityStatus is not "assessed". */
  severity: DiseaseSeverity;
  severityStatus?: CucumberSeverityStatus;
  /** Share of the visible leaf area with symptoms, 0-100 (only when assessed). */
  affectedAreaPercent?: number | null;
  /** Method note, or the reason severity was not assessed. */
  severityNote?: string;
  model: string;
  source: PredictionSource;
  isHealthy: boolean;
  symptoms?: string[];
  causes?: string[];
  treatment?: string[];
  prevention?: string[];
  notes?: string;
}

export interface SavedCucumberPrediction extends CucumberPredictionResult {
  id: string;
  imageUri: string | null;
  createdAt: string;
}

export type NewSavedCucumberPrediction = Omit<SavedCucumberPrediction, "id" | "createdAt">;

export interface SelectedCucumberImage {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
}

export interface CucumberOverviewStats {
  totalScans: number;
  diseasesDetected: number;
  healthyPlantsCount: number;
  healthyPercentage: number;
  activeAlerts: number;
}
