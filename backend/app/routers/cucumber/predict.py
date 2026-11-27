"""POST /predict/cucumber - diagnose one cucumber leaf."""
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.concurrency import run_in_threadpool

from app import database
from app.core.owner import Owner, get_owner
from app.schemas_cucumber import CucumberPredictionResponse
from app.services import cucumber_service as svc
from app.services.inference import ERROR_RESPONSES, classify_upload
from app.services.model_service import cucumber_model_service

router = APIRouter(tags=["cucumber: predict"])

PREDICT_PATH = "/predict/cucumber"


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
    result = svc.build_prediction(raw, cucumber_model_service)
    prediction_id = await run_in_threadpool(
        svc.save_prediction, database.get_db(), result, image.filename, owner
    )
    result.update(prediction_id=prediction_id, saved=prediction_id is not None)
    return result
