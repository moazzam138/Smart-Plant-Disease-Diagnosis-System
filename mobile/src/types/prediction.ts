export type DiseaseSeverity = "Mild" | "Moderate" | "Severe" | "Unknown";

export type PredictionSource = "mock" | "api";

/**
 * Outcome of the backend's image-based severity estimate (tomato /predict).
 * - assessed:       severity is Mild/Moderate/Severe from measured affected leaf area
 * - unavailable:    could not be measured reliably (see severityNote for why)
 * - not_applicable: no disease detected (healthy leaf)
 */
export type SeverityStatus = "assessed" | "unavailable" | "not_applicable";

/** Confidence is normalized to a percentage from 0 through 100. */
export interface PredictionResult {
  /** Readable disease name shown to the user, e.g. "Late Blight". */
  disease: string;
  /** Raw ML class label from the backend, e.g. "Tomato___Late_blight" (API results only). */
  label?: string;
  confidence: number;
  /** "Unknown" whenever severityStatus is not "assessed". */
  severity: DiseaseSeverity;
  severityStatus?: SeverityStatus;
  /** Share of visible leaf area with symptoms, 0-100 (only when assessed). */
  affectedAreaPercent?: number | null;
  /** Method note, or the reason severity could not be assessed. */
  severityNote?: string;
  model: string;
  source: PredictionSource;
}

/** Prediction record persisted locally for the History screen. */
export interface SavedPrediction extends PredictionResult {
  id: string;
  imageUri: string | null;
  createdAt: string;
}

export type NewSavedPrediction = Omit<SavedPrediction, "id" | "createdAt">;

/**
 * JSON returned by POST /predict (see backend README "Prediction contract").
 * `disease` is the raw ML label; `display_name` is the readable name.
 */
export interface PredictionApiResponse {
  disease?: unknown;
  display_name?: unknown;
  confidence?: unknown;
  severity?: unknown;
  severity_status?: unknown;
  affected_area_percent?: unknown;
  severity_note?: unknown;
  model?: unknown;
  data?: {
    disease?: unknown;
    display_name?: unknown;
    confidence?: unknown;
    severity?: unknown;
    severity_status?: unknown;
    affected_area_percent?: unknown;
    severity_note?: unknown;
    model?: unknown;
  };
}

/** Local image-picker metadata required to construct a multipart upload. */
export interface SelectedImage {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
}