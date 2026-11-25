export type DiseaseSeverity = "Mild" | "Moderate" | "Severe" | "Unknown";

export type PredictionSource = "mock" | "api";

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
  severity: DiseaseSeverity;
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
