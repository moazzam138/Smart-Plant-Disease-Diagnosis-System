"""POST /predict/cucumber - diagnose one cucumber leaf."""
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.concurrency import run_in_threadpool

from app import database
from app.core.owner import Owner, get_owner
from app.schemas_cucumber import CucumberPredictionResponse, CucumberSeverityResponse
from app.services import cucumber_service as svc
from app.services.cucumber_severity import assess_cucumber_leaf_area, assess_cucumber_severity
from app.services.inference import ERROR_RESPONSES, classify_upload, read_upload
from app.services.model_service import cucumber_model_service
from app.services.preprocessing import InvalidImageError, decode_image

router = APIRouter(tags=["cucumber: predict"])

PREDICT_PATH = "/predict/cucumber"
SEVERITY_PATH = "/cucumber/severity"


def _assess(data: bytes, raw: dict) -> dict:
    """Image-based severity estimate. Never raises; failures become 'unavailable'."""
    try:
        img = decode_image(data)
    except Exception:
        return {
            "severity": None,
            "severity_status": "unavailable",
            "affected_area_percent": None,
            "severity_note": "Leaf image analysis failed, so severity could not be assessed.",
        }
    return assess_cucumber_severity(img, raw["disease"], raw["confidence"])


@router.post(
    PREDICT_PATH,
    response_model=CucumberPredictionResponse,
    responses=ERROR_RESPONSES,
    summary="Diagnose one cucumber leaf image",
)
async def predict_cucumber(
    image: UploadFile = File(..., description="Cucumber leaf photo (JPG, PNG or WebP)"),
    crop: Optional[str] = Form(None, description="Optional; the app sends 'cucumber'"),
    owner: Owner = Depends(get_owner),
):
    """Upload one image as multipart/form-data in the field **image**.

    `disease` is the key the app looks up (e.g. `powdery_mildew`); `label` is the
    raw model class. The scan is saved to the owner's history (Bearer token or
    `X-Device-Id`) when MongoDB is connected; saving never blocks the result."""
    if crop and crop.strip().lower() != "cucumber":
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"This endpoint diagnoses cucumber leaves only (got crop='{crop}'). "
            "Use POST /predict for tomato.",
        )
    raw = await classify_upload(cucumber_model_service, image)
    # classify_upload already validated the file; read it again for the severity estimate.
    await image.seek(0)
    assessment = await run_in_threadpool(_assess, await image.read(), raw)
    result = svc.build_prediction(raw, cucumber_model_service, assessment)
    prediction_id = await run_in_threadpool(
        svc.save_prediction, database.get_db(), result, image.filename, owner
    )
    result.update(prediction_id=prediction_id, saved=prediction_id is not None)
    return result


def _leaf_area(data: bytes) -> dict:
    img = decode_image(data)  # raises InvalidImageError for unreadable files
    result = assess_cucumber_leaf_area(img)
    return {**result, "severity": result["severity"] or "Unknown"}


@router.post(
    SEVERITY_PATH,
    response_model=CucumberSeverityResponse,
    responses={k: v for k, v in ERROR_RESPONSES.items() if k != 503},
    summary="Measure affected leaf area from a cucumber photo (no diagnosis)",
)
async def cucumber_leaf_severity(
    image: UploadFile = File(..., description="Cucumber leaf photo (JPG, PNG or WebP)"),
):
    """Photo-only severity estimate: share of the visible leaf with lesions,
    yellowing or mildew. Works without the cucumber model, so the app can show a
    measured severity while the model is not installed. Not disease-specific."""
    data = await read_upload(image)
    try:
        return await run_in_threadpool(_leaf_area, data)
    except InvalidImageError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc))
