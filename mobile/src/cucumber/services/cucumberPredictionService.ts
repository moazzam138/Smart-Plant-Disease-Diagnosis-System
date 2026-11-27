import type {
  CucumberPredictionResult,
  CucumberSeverityStatus,
  DiseaseSeverity,
  SelectedCucumberImage,
} from "../types/cucumber";
import { getCucumberDiseaseByKey } from "../data/cucumberDiseases";

/**
 * Shared backend URL configuration from mobile environment.
 * Default matches the backend configuration for Android emulator / network IP.
 */
const BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? "http://10.0.2.2:8000"
).replace(/\/+$/, "");

/** Cucumber prediction endpoint contract: POST /predict/cucumber (multipart, field "image"). */
export const CUCUMBER_API_ENDPOINT = `${BASE_URL}/predict/cucumber`;
/** Photo-only affected-leaf-area estimate; works even when the cucumber model is not installed. */
export const CUCUMBER_SEVERITY_ENDPOINT = `${BASE_URL}/cucumber/severity`;
export const CUCUMBER_TIMEOUT_MS = 25000;

const SUPPORTED_IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function resolveImageData(image: SelectedCucumberImage): {
  name: string;
  type: string;
} {
  if (!image.uri?.trim()) {
    throw new Error("Please capture or select a cucumber leaf image.");
  }

  const extension =
    image.fileName?.split(".").pop()?.toLowerCase() ??
    image.uri.split(/[?#]/, 1)[0].split(".").pop()?.toLowerCase();
  const type =
    (extension && SUPPORTED_IMAGE_TYPES[extension]) ||
    image.mimeType ||
    "image/jpeg";
  const name = image.fileName?.trim() || `cucumber-leaf.${extension || "jpg"}`;

  return { name, type };
}

type SeverityFields = Pick<
  CucumberPredictionResult,
  "severity" | "severityStatus" | "affectedAreaPercent" | "severityNote"
>;

function normalizeLevel(value: unknown): DiseaseSeverity {
  if (typeof value !== "string") return "Unknown";
  const v = value.trim().toLowerCase();
  if (v === "mild") return "Mild";
  if (v === "moderate") return "Moderate";
  if (v === "severe") return "Severe";
  return "Unknown";
}

function notAssessed(note: string, status: CucumberSeverityStatus = "unavailable"): SeverityFields {
  return { severity: "Unknown", severityStatus: status, affectedAreaPercent: null, severityNote: note };
}

/**
 * Maps the backend's image-based severity. A level and percentage are only shown
 * when the server says severity was assessed and sends valid values; anything
 * missing, null or malformed is reported as "not assessed", never invented.
 */
function normalizeSeverity(payload: Record<string, unknown>): SeverityFields {
  const note = typeof payload.severity_note === "string" ? payload.severity_note.trim() : "";
  const status = typeof payload.severity_status === "string"
    ? payload.severity_status.trim().toLowerCase()
    : undefined;

  if (status === "not_applicable") {
    return notAssessed(note || "No disease detected, so there is no severity to grade.", "not_applicable");
  }
  if (status === "unavailable") {
    return notAssessed(note || "Severity could not be assessed for this photo.");
  }
  if (status !== "assessed") {
    return notAssessed("The server did not return a severity assessment for this scan.");
  }

  const severity = normalizeLevel(payload.severity);
  if (severity === "Unknown") {
    return notAssessed("The server returned an invalid severity value, so it is not shown.");
  }
  const percent = payload.affected_area_percent;
  const validPercent =
    typeof percent === "number" && Number.isFinite(percent) && percent >= 0 && percent <= 100;
  return {
    severity,
    severityStatus: "assessed",
    affectedAreaPercent: validPercent ? Math.round(percent * 10) / 10 : null,
    severityNote: note,
  };
}

type UploadOutcome =
  | { kind: "response"; status: number; body: string }
  | { kind: "network" }
  | { kind: "timeout" };

/**
 * Multipart upload with React Native's XMLHttpRequest. Expo's global fetch
 * (SDK 52+) rejects React Native file parts ({ uri, name, type }) with
 * "Unsupported FormDataPart implementation", so fetch cannot send the photo.
 */
function postMultipart(url: string, body: FormData, timeoutMs: number): Promise<UploadOutcome> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.timeout = timeoutMs;
    xhr.setRequestHeader("Accept", "application/json");
    xhr.onload = () => resolve({ kind: "response", status: xhr.status, body: xhr.responseText ?? "" });
    xhr.onerror = () => resolve({ kind: "network" });
    xhr.ontimeout = () => resolve({ kind: "timeout" });
    xhr.send(body);
  });
}

/**
 * Measures the affected leaf area of the photo without a diagnosis
 * (POST /cucumber/severity). Used when the cucumber model is unavailable so the
 * severity shown is still measured from the real photo, never invented.
 */
async function measureLeafArea(
  image: SelectedCucumberImage,
  file: { name: string; type: string },
): Promise<SeverityFields> {
  const form = new FormData();
  form.append("image", { uri: image.uri, name: file.name, type: file.type } as any);
  const outcome = await postMultipart(CUCUMBER_SEVERITY_ENDPOINT, form, CUCUMBER_TIMEOUT_MS);
  if (outcome.kind !== "response" || outcome.status < 200 || outcome.status >= 300) {
    return notAssessed("Severity could not be measured: the server did not respond.");
  }
  try {
    return normalizeSeverity(JSON.parse(outcome.body));
  } catch {
    return notAssessed("Severity could not be measured: the server sent an unreadable response.");
  }
}

/**
 * Perform disease diagnosis on a cucumber leaf image.
 *
 * 1. Sends the photo to POST /predict/cucumber.
 * 2. If the backend is unreachable or the cucumber model is not deployed yet,
 *    returns a clearly labelled demo prediction (source="mock").
 */
export async function analyzeCucumberLeaf(
  image: SelectedCucumberImage,
): Promise<CucumberPredictionResult> {
  const { name, type } = resolveImageData(image);

  const formData = new FormData();
  formData.append("image", {
    uri: image.uri,
    name,
    type,
  } as any);
  formData.append("crop", "cucumber");

  const outcome = await postMultipart(CUCUMBER_API_ENDPOINT, formData, CUCUMBER_TIMEOUT_MS);

  if (outcome.kind === "response" && outcome.status >= 200 && outcome.status < 300) {
    let data: any = null;
    try {
      data = JSON.parse(outcome.body);
    } catch {
      data = null;
    }
    const payload = data?.data ?? data;
    if (payload && typeof payload === "object") {
      const diseaseKey = (payload.disease ?? "powdery_mildew")
        .toLowerCase()
        .replace(/[\s-]+/g, "_");
      const info = getCucumberDiseaseByKey(diseaseKey);

      return {
        disease: payload.display_name || info.displayName,
        scientificName: info.scientificName,
        label: payload.disease || diseaseKey,
        confidence: Math.round((payload.confidence ?? 0.95) * (payload.confidence <= 1 ? 100 : 1)),
        ...normalizeSeverity(payload),
        model: payload.model || "AgriCare CucumberNet AI (API)",
        source: "api",
        isHealthy: info.key === "healthy",
        symptoms: info.symptoms,
        causes: info.causes,
        treatment: info.management,
        prevention: info.prevention,
      };
    }
  } else {
    // Visible in the Expo terminal; helps diagnose backend / network problems.
    console.warn(
      `[cucumber] POST ${CUCUMBER_API_ENDPOINT} failed:`,
      outcome.kind === "response" ? `HTTP ${outcome.status} ${outcome.body.slice(0, 160)}` : outcome.kind,
    );
  }

  // Severity is measured from the real photo even in demo mode.
  const measured = await measureLeafArea(image, { name, type });

  // Fallback demo simulation:
  // Randomly select realistic cucumber disease (or Healthy) for demo evaluation.
  // "Healthy" is not offered when the photo itself shows measurable damage.
  const demoKeys = [
    "powdery_mildew",
    "downy_mildew",
    "anthracnose",
    ...(measured.severityStatus === "assessed" ? [] : ["healthy"]),
  ];
  const pickedKey = demoKeys[Math.floor(Math.random() * demoKeys.length)];
  const diseaseInfo = getCucumberDiseaseByKey(pickedKey);

  const mockConfidence =
    pickedKey === "healthy"
      ? 96.5
      : pickedKey === "powdery_mildew"
      ? 94.2
      : pickedKey === "downy_mildew"
      ? 91.8
      : 88.4;

  return {
    disease: diseaseInfo.displayName,
    scientificName: diseaseInfo.scientificName,
    label: diseaseInfo.key,
    confidence: mockConfidence,
    // Measured from the photo (not disease-specific); "not assessed" if that failed.
    ...measured,
    model: "AgriCare CucumberNet-v2 (Demo/Sample Mode)",
    source: "mock",
    isHealthy: diseaseInfo.key === "healthy",
    symptoms: diseaseInfo.symptoms,
    causes: diseaseInfo.causes,
    treatment: diseaseInfo.management,
    prevention: diseaseInfo.prevention,
    notes:
      "Demo prediction: Backend cucumber endpoint (POST /predict/cucumber) is pending backend model deployment.",
  };
}
