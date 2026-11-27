import type { NavigatorScreenParams } from "@react-navigation/native";
import type { DiseaseSeverity, PredictionSource, SeverityStatus } from "../types/prediction";

export type CropType = "tomato" | "cucumber";

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  Scan: undefined;
  Insights: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Preview: {
    imageUri?: string;
    fileName?: string | null;
    mimeType?: string | null;
    crop?: CropType;
  };
  Analysis: {
    imageUri: string;
    crop?: CropType;
  };
  Result: {
    imageUri?: string;
    disease?: string;
    scientificName?: string;
    confidence?: number;
    severity?: DiseaseSeverity;
    /** Tomato image-based severity details (absent on older records / cucumber). */
    severityStatus?: SeverityStatus;
    affectedAreaPercent?: number | null;
    severityNote?: string;
    model?: string;
    source?: PredictionSource;
    crop?: CropType;
    symptoms?: string[];
    causes?: string[];
    treatment?: string[];
    prevention?: string[];
    notes?: string;
  };
  Treatment: {
    disease: string;
    scientificName?: string;
    severity: string;
    confidence: number;
    crop?: CropType;
    treatment?: string[];
    prevention?: string[];
  };

  // Dedicated cucumber routes
  CucumberPreview: {
    imageUri?: string;
    fileName?: string | null;
    mimeType?: string | null;
  };
  CucumberAnalysis: { imageUri: string };
  CucumberResult: {
    imageUri?: string;
    disease?: string;
    scientificName?: string;
    confidence?: number;
    severity?: DiseaseSeverity;
    severityStatus?: SeverityStatus;
    affectedAreaPercent?: number | null;
    severityNote?: string;
    model?: string;
    source?: PredictionSource;
  };
  CucumberTreatment: {
    disease: string;
    scientificName?: string;
    severity: string;
    confidence: number;
  };
};
