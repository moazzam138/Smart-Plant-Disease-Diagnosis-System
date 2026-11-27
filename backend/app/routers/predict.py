"""POST /predict - the core diagnosis endpoint (Week 2 items 02-08, 10)."""
import logging
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, File, UploadFile
from fastapi.concurrency import run_in_threadpool

from app import database
from app.core.security import get_optional_user
from app.data.diseases import canonical_key
from app.schemas import PredictionResponse
from app.services.inference import ERROR_RESPONSES, classify_upload
from app.services.model_service import model_service
from app.services.preprocessing import decode_image
from app.services.tomato_severity import assess_tomato_severity

log = logging.getLogger("smart_tomato.predict")
router = APIRouter(tags=["prediction"])


def _save(result: dict, image_name: Optional[str], user: Optional[dict]) -> Optional[str]:
    """Best-effort history save. Failure is logged and never breaks /predict."""
    db = database.get_db()
    if db is None:
        return None
    try:
        doc = {
            "user_id": str(user["_id"]) if user else None,
            "disease": result["disease"],
            "display_name": result["display_name"],
            "confidence": result["confidence"],
            "model": result["model"],
            "is_healthy": result["is_healthy"],
            "top_predictions": result["top_predictions"],
            "is_mock": result["is_mock"],
            "severity": result["severity"],
            "severity_status": result["severity_status"],
            "affected_area_percent": result["affected_area_percent"],
            "image_name": image_name,
            "image_width": result["image_width"],
            "image_height": result["image_height"],
            "inference_ms": result["inference_ms"],
            "created_at": result["created_at"],
        }
        return str(db["predictions"].insert_one(doc).inserted_id)
    except Exception as exc:
        log.error("Could not save prediction to MongoDB: %s", exc)
        return None


def _severity(data: bytes, result: dict) -> dict:
    """Image-based severity estimate. Never raises; failures become 'unavailable'."""
    try:
        img = decode_image(data)
    except Exception:
        log.warning("Severity: could not re-decode image", exc_info=True)
        return {
            "severity": None,
            "severity_status": "unavailable",
            "affected_area_percent": None,
            "severity_note": "Leaf image analysis failed, so severity could not be assessed.",
        }
    return assess_tomato_severity(img, result["disease"], result["confidence"])


async def _predict(image: UploadFile, user: Optional[dict]) -> dict:
    result = await classify_upload(model_service, image)

    # classify_upload already validated the file; read it again for the severity estimate.
    await image.seek(0)
    data = await image.read()
    result.update(await run_in_threadpool(_severity, data, result))

    result.update(
        model=model_service.model_name,
        is_healthy=canonical_key(result["disease"]) == "healthy",
        is_mock=model_service.is_mock,
        created_at=datetime.now(timezone.utc),
        status="success",
    )
    prediction_id = await run_in_threadpool(_save, result, image.filename, user)
    result.update(prediction_id=prediction_id, saved=prediction_id is not None)
    return result


@router.post(
    "/predict",
    response_model=PredictionResponse,
    responses=ERROR_RESPONSES,
    summary="Diagnose one tomato leaf image",
)
async def predict(
    image: UploadFile = File(..., description="Leaf photo (JPG, PNG or WebP)"),
    user: Optional[dict] = Depends(get_optional_user),
):
    """Upload one image as multipart/form-data in the field **image**.
    A Bearer token is optional; if sent, the saved prediction is linked to that user."""
    return await _predict(image, user)


# Older path used by the first version of the mobile app. Kept so an app that
# has not pulled the latest config still works. Not shown in /docs.
@router.post("/api/predictions/analyze", response_model=PredictionResponse, include_in_schema=False)
async def predict_legacy(
    image: UploadFile = File(...),
    user: Optional[dict] = Depends(get_optional_user),
):
    return await _predict(image, user)
