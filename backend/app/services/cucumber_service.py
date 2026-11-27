"""Cucumber predictions: turn a model result into the app's contract, and
store / read / export scan history in MongoDB.

Kept separate from the routers so the HTTP layer stays thin and these functions
can be tested without a server.

MongoDB collection `cucumber_predictions` (snake_case, confidence 0..1):
  user_id, device_id, disease_key, label, display_name, scientific_name,
  confidence, severity, model, is_healthy, is_mock, top_predictions, notes,
  image_name, image_width, image_height, inference_ms, created_at
"""
import csv
import io
import logging
from datetime import datetime, timezone
from typing import Iterable, Optional

from pymongo.database import Database

from app.core.owner import Owner
from app.data.cucumber_diseases import HEALTHY_KEY, disease_info, disease_key
from app.services.model_service import ModelService

log = logging.getLogger("smart_tomato.cucumber")

COLLECTION = "cucumber_predictions"
LOW_CONFIDENCE = 0.5

MOCK_NOTE = "Mock cucumber model: this prediction is random and for development only."
LOW_CONFIDENCE_NOTE = (
    "Low confidence. Retake the photo of a single leaf in good, even light for a clearer result."
)


def utc(dt: datetime) -> datetime:
    """MongoDB returns naive UTC datetimes; make them timezone-aware."""
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


# ---------- prediction ----------
def reference(key: str) -> dict:
    """Reference lists for a key; empty lists for a class the app has no info on."""
    info = disease_info(key) or {}
    return {
        "scientific_name": info.get("scientific_name"),
        "severity": info.get("severity_default", "Unknown"),
        "symptoms": info.get("symptoms", []),
        "causes": info.get("causes", []),
        "treatment": info.get("management", []),
        "prevention": info.get("prevention", []),
    }


def _note(confidence: float, is_mock: bool) -> Optional[str]:
    if is_mock:
        return MOCK_NOTE
    if confidence < LOW_CONFIDENCE:
        return LOW_CONFIDENCE_NOTE
    return None


NOT_ASSESSED = {
    "severity_status": "unavailable",
    "affected_area_percent": None,
    "severity_note": "Severity was not assessed for this scan.",
}


def severity_fields(assessment: Optional[dict]) -> dict:
    """Image-based severity (services/cucumber_severity.py) -> response fields.
    `severity` is only Mild/Moderate/Severe when it was measured from the photo;
    otherwise it is "Unknown" and severity_note says why."""
    if not assessment:
        return {"severity": "Unknown", **NOT_ASSESSED}
    assessed = assessment["severity_status"] == "assessed" and assessment["severity"]
    return {
        "severity": assessment["severity"] if assessed else "Unknown",
        "severity_status": assessment["severity_status"],
        "affected_area_percent": assessment["affected_area_percent"] if assessed else None,
        "severity_note": assessment["severity_note"],
    }


def build_prediction(raw: dict, service: ModelService, assessment: Optional[dict] = None) -> dict:
    """Model output (from ModelService.predict_bytes) -> CucumberPredictionResponse fields.

    `assessment` is the image-based severity estimate. The disease's typical
    (default) severity is no longer reported as if it were measured."""
    label = raw["disease"]
    key = disease_key(label)
    return {
        **raw,
        **reference(key),
        **severity_fields(assessment),
        "disease": key,
        "label": label,
        "model": service.model_name,
        "is_healthy": key == HEALTHY_KEY,
        "is_mock": service.is_mock,
        "source": "mock" if service.is_mock else "api",
        "crop": "cucumber",
        "notes": _note(raw["confidence"], service.is_mock),
        "status": "success",
        "created_at": datetime.now(timezone.utc),
    }


# ---------- history ----------
def save_prediction(
    db: Optional[Database], result: dict, image_name: Optional[str], owner: Owner
) -> Optional[str]:
    """Best-effort save. Failure is logged and never breaks the prediction."""
    if db is None:
        return None
    try:
        doc = {
            **owner.fields,
            "disease_key": result["disease"],
            "label": result["label"],
            "display_name": result["display_name"],
            "scientific_name": result["scientific_name"],
            "confidence": result["confidence"],
            "severity": result["severity"],
            "severity_status": result["severity_status"],
            "affected_area_percent": result["affected_area_percent"],
            "model": result["model"],
            "is_healthy": result["is_healthy"],
            "is_mock": result["is_mock"],
            "top_predictions": result["top_predictions"],
            "notes": result["notes"],
            "image_name": image_name,
            "image_width": result["image_width"],
            "image_height": result["image_height"],
            "inference_ms": result["inference_ms"],
            "created_at": result["created_at"],
        }
        return str(db[COLLECTION].insert_one(doc).inserted_id)
    except Exception as exc:
        log.error("Could not save cucumber prediction to MongoDB: %s", exc)
        return None


def to_saved_record(doc: dict) -> dict:
    """Mongo document -> SavedCucumberPrediction fields (the app's history shape)."""
    ref = reference(doc["disease_key"])
    return {
        "id": str(doc["_id"]),
        "disease": doc["display_name"],
        "scientific_name": doc.get("scientific_name") or ref["scientific_name"],
        "label": doc["disease_key"],
        "confidence": round(doc["confidence"] * 100, 1),
        "severity": doc["severity"],
        "severity_status": doc.get("severity_status"),
        "affected_area_percent": doc.get("affected_area_percent"),
        "model": doc["model"],
        "source": "mock" if doc.get("is_mock") else "api",
        "is_healthy": doc["is_healthy"],
        "symptoms": ref["symptoms"],
        "causes": ref["causes"],
        "treatment": ref["treatment"],
        "prevention": ref["prevention"],
        "notes": doc.get("notes"),
        "image_uri": None,
        "created_at": utc(doc["created_at"]),
    }


EXPORT_COLUMNS = [
    "created_at", "disease", "disease_key", "confidence_pct", "severity",
    "affected_area_pct", "is_healthy", "model", "source", "notes",
]


def export_csv(docs: Iterable[dict]) -> str:
    """Scan history as CSV text (one row per scan, newest first)."""
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(EXPORT_COLUMNS)
    for doc in docs:
        writer.writerow([
            utc(doc["created_at"]).isoformat(timespec="seconds"),
            doc["display_name"],
            doc["disease_key"],
            round(doc["confidence"] * 100, 1),
            doc["severity"],
            "" if doc.get("affected_area_percent") is None else doc["affected_area_percent"],
            "yes" if doc["is_healthy"] else "no",
            doc["model"],
            "mock" if doc.get("is_mock") else "api",
            doc.get("notes") or "",
        ])
    return buf.getvalue()
