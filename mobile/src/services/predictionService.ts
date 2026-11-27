import {
  ALLOW_MOCK_FALLBACK,
  MODE,
  PREDICTION_ENDPOINT,
  TIMEOUT,
} from "../config/api";
import type {
  DiseaseSeverity,
  PredictionApiResponse,
  PredictionResult,
  SelectedImage,
  SeverityStatus,
} from "../types/prediction";

const SUPPORTED_IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function getImageFile(image: SelectedImage): { name: string; type: string } {
  if (!image.uri?.trim()) {
    throw new Error("Please capture or select a leaf photo before analyzing.");
  }

  const extension = image.fileName?.split(".").pop()?.toLowerCase()
    ?? image.uri.split(/[?#]/, 1)[0].split(".").pop()?.toLowerCase();
  const extensionType = extension ? SUPPORTED_IMAGE_TYPES[extension] : undefined;
  const mimeType = image.mimeType?.toLowerCase().split(";")[0].trim();
  const mimeExtension = mimeType
    ? Object.keys(SUPPORTED_IMAGE_TYPES).find(
        (key) => SUPPORTED_IMAGE_TYPES[key] === mimeType,
      )
    : undefined;
  const type = mimeType && mimeExtension ? mimeType : extensionType;

  if (!type) {
    throw new Error("This photo format is not supported. Please use a JPG, PNG, or WebP image.");
  }

  if (mimeType && !mimeExtension) {
    throw new Error("This photo format is not supported. Please use a JPG, PNG, or WebP image.");
  }

  const resolvedExtension = mimeExtension ?? extension ?? "jpg";
  const selectedFileName = image.fileName?.trim();
  const selectedNameExtension = selectedFileName?.split(".").pop()?.toLowerCase();
  const selectedNameMatchesType = selectedNameExtension
    ? SUPPORTED_IMAGE_TYPES[selectedNameExtension] === type
    : false;
  const name = selectedNameMatchesType && selectedFileName
    ? selectedFileName
    : `tomato-leaf.${resolvedExtension}`;

  return { name, type };
}

function normalizeConfidence(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("The prediction service returned an invalid confidence value.");
  }

  const percent = value <= 1 ? value * 100 : value;
  if (percent < 0 || percent > 100) {
    throw new Error("The prediction service returned an invalid confidence value.");
  }

  return Math.round(percent * 100) / 100;
}

function normalizeSeverity(value: unknown): DiseaseSeverity {
  if (typeof value !== "string") return "Unknown";
  const normalized = value.trim().toLowerCase();
  if (normalized === "mild") return "Mild";
  if (normalized === "moderate") return "Moderate";
  if (normalized === "severe") return "Severe";
  return "Unknown";
}

type SeverityFields = Pick<
  PredictionResult,
  "severity" | "severityStatus" | "affectedAreaPercent" | "severityNote"
>;

function unavailable(note: string): SeverityFields {
  return { severity: "Unknown", severityStatus: "unavailable", affectedAreaPercent: null, severityNote: note };
}

/**
 * Maps the backend's severity fields. A severity is only shown when the server
 * says it was assessed AND sends a valid level; anything missing, null or
 * malformed becomes "unavailable" so the app never shows an invented severity.
 */
function normalizeSeverityFields(response: {
  severity?: unknown;
  severity_status?: unknown;
  affected_area_percent?: unknown;
  severity_note?: unknown;
}): SeverityFields {
  const note = typeof response.severity_note === "string" ? response.severity_note.trim() : "";
  const status = typeof response.severity_status === "string"
    ? (response.severity_status.trim().toLowerCase() as SeverityStatus)
    : undefined;

  if (status === "not_applicable") {
    return {
      severity: "Unknown",
      severityStatus: "not_applicable",
      affectedAreaPercent: null,
      severityNote: note || "No disease detected, so there is no severity to grade.",
    };
  }
  if (status === "unavailable") {
    return unavailable(note || "Severity could not be assessed for this photo.");
  }
  if (status !== "assessed") {
    return unavailable("The server did not return a severity assessment for this scan.");
  }

  const severity = normalizeSeverity(response.severity);
  const percent = response.affected_area_percent;
  if (severity === "Unknown") {
    return unavailable("The server returned an invalid severity value, so it is not shown.");
  }
  const validPercent = typeof percent === "number" && Number.isFinite(percent) && percent >= 0 && percent <= 100;
  return {
    severity,
    severityStatus: "assessed",
    affectedAreaPercent: validPercent ? Math.round(percent * 10) / 10 : null,
    severityNote: note,
  };
}

function normalizeApiResponse(payload: PredictionApiResponse): PredictionResult {
  const response = payload.data ?? payload;

  if (typeof response.disease !== "string" || !response.disease.trim()) {
    throw new Error("The prediction service returned an incomplete result. Please try again.");
  }

  const label = response.disease.trim();
  const displayName = typeof response.display_name === "string" && response.display_name.trim()
    ? response.display_name.trim()
    : label;

  return {
    disease: displayName,
    label,
    confidence: normalizeConfidence(response.confidence),
    ...normalizeSeverityFields(response),
    model: typeof response.model === "string" && response.model.trim()
      ? response.model.trim()
      : "Model not specified",
    source: "api",
  };
}

function createMockPrediction(): PredictionResult {
  return {
    disease: "Early Blight",
    confidence: 93,
    // Demo data only: no image was analysed, so no severity is claimed.
    severity: "Unknown",
    severityStatus: "unavailable",
    affectedAreaPercent: null,
    severityNote: "Demo result - severity was not assessed.",
    model: "Mock Model",
    source: "mock",
  };
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

type UploadOutcome =
  | { kind: "response"; status: number; body: string }
  | { kind: "network"; message: string }
  | { kind: "timeout" };

/**
 * Sends multipart form data with React Native's XMLHttpRequest.
 *
 * Why not fetch: from Expo SDK 52+ the global fetch is `expo/fetch`, which rejects
 * React Native-style file parts ({ uri, name, type }) with
 * "Unsupported FormDataPart implementation". RN's XMLHttpRequest still uploads
 * local files from their `file://` URI, so it is used for the image upload.
 */
function postMultipart(url: string, body: FormData, timeoutMs: number): Promise<UploadOutcome> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.timeout = timeoutMs;
    xhr.setRequestHeader("Accept", "application/json");
    xhr.onload = () => resolve({ kind: "response", status: xhr.status, body: xhr.responseText ?? "" });
    xhr.onerror = () => resolve({ kind: "network", message: "XMLHttpRequest network error" });
    xhr.ontimeout = () => resolve({ kind: "timeout" });
    // Content-Type (with the multipart boundary) is set by the runtime - do not set it here.
    xhr.send(body);
  });
}

/** Reads FastAPI's {"detail": "..."} error message, if present. */
function readErrorDetail(body: string): string | null {
  try {
    const parsed = JSON.parse(body) as { detail?: unknown };
    return typeof parsed?.detail === "string" && parsed.detail.trim() ? parsed.detail.trim() : null;
  } catch {
    return null;
  }
}

async function requestPrediction(
  image: SelectedImage,
  file: { name: string; type: string },
): Promise<PredictionResult> {
  const formData = new FormData();
  const imagePart = {
    uri: image.uri,
    name: file.name,
    type: file.type,
  } as unknown as Blob;
  formData.append("image", imagePart);

  const outcome = await postMultipart(PREDICTION_ENDPOINT, formData, TIMEOUT);

  if (outcome.kind !== "response") {
    // Visible in the Expo terminal - helps diagnose network problems.
    console.warn(
      `[prediction] POST ${PREDICTION_ENDPOINT} failed:`,
      outcome.kind === "timeout" ? "timeout" : outcome.message,
      { uri: image.uri, name: file.name, type: file.type },
    );
    if (outcome.kind === "timeout") {
      throw new Error("The analysis took too long. Please try again when your connection is stable.");
    }
    throw new Error(
      `We could not reach the prediction service at ${PREDICTION_ENDPOINT}. Check your connection and try again.`,
    );
  }

  const { status, body } = outcome;
  if (status < 200 || status >= 300) {
    const detail = readErrorDetail(body);
    console.warn(`[prediction] POST ${PREDICTION_ENDPOINT} returned ${status}:`, detail ?? body.slice(0, 200));
    if (status === 404) {
      throw new Error("The prediction service endpoint is not available yet. Please try again later.");
    }
    if (status === 503) {
      throw new Error("The diagnosis model is not ready on the server yet. Please try again shortly.");
    }
    if (status >= 500 || status === 0) {
      throw new Error("The prediction service is temporarily unavailable. Please try again later.");
    }
    if (status === 413) {
      throw new Error("This photo is too large. Please choose a smaller image.");
    }
    // 400 / 415: the server explains what is wrong with the photo.
    throw new Error(detail ?? "The photo could not be analyzed. Please check it and try again.");
  }

  let payload: PredictionApiResponse;
  try {
    payload = JSON.parse(body) as PredictionApiResponse;
  } catch {
    throw new Error("The prediction service sent an unreadable response. Please try again.");
  }

  if (!payload || typeof payload !== "object") {
    throw new Error("The prediction service sent an invalid result. Please try again.");
  }

  return normalizeApiResponse(payload);
}

/**
 * Validates a selected leaf image and produces a mock result or API prediction.
 * Multipart boundaries are deliberately left to the networking runtime.
 */
export async function analyzeImage(image: SelectedImage): Promise<PredictionResult> {
  const file = getImageFile(image);
  console.log(`[prediction] mode=${MODE} endpoint=${PREDICTION_ENDPOINT}`);

  if (MODE === "mock") {
    await wait(650);
    return createMockPrediction();
  }

  try {
    return await requestPrediction(image, file);
  } catch (error) {
    if (ALLOW_MOCK_FALLBACK) {
      await wait(250);
      return createMockPrediction();
    }

    throw error instanceof Error
      ? error
      : new Error("The prediction could not be completed. Please try again.");
  }
}