"""Upload validation + inference, shared by every crop's predict endpoint.

Maps service errors to the HTTP errors documented in the README:
400 bad image, 413 too large, 415 wrong type, 503 model not loaded, 500 other.
"""
import logging

from fastapi import HTTPException, UploadFile, status
from fastapi.concurrency import run_in_threadpool

from app.config import settings
from app.services.model_service import ModelNotReadyError, ModelService
from app.services.preprocessing import ALLOWED_CONTENT_TYPES, InvalidImageError

log = logging.getLogger("smart_tomato.inference")

MISSING_IMAGE_MESSAGE = (
    "No image uploaded. Send the photo as multipart/form-data in a field named 'image'."
)

ERROR_RESPONSES = {
    400: {"description": "No image, empty file, or not a readable image"},
    413: {"description": "Image larger than MAX_UPLOAD_MB"},
    415: {"description": "Unsupported file type (use JPG, PNG or WebP)"},
    503: {"description": "Model not loaded on the server"},
}


async def read_upload(image: UploadFile) -> bytes:
    """Read the upload, rejecting non-image content types and oversize files."""
    ctype = (image.content_type or "").lower().split(";")[0].strip()
    if ctype and ctype not in ALLOWED_CONTENT_TYPES and ctype != "application/octet-stream":
        raise HTTPException(
            status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            f"Unsupported file type '{ctype}'. Please upload a JPG, PNG or WebP image.",
        )
    limit = int(settings.MAX_UPLOAD_MB * 1024 * 1024)
    data = await image.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(
            413,
            f"Image is too large. Maximum size is {settings.MAX_UPLOAD_MB:g} MB.",
        )
    return data


async def classify_upload(service: ModelService, image: UploadFile) -> dict:
    """Validate the upload and run it through `service`. Returns the raw model result."""
    data = await read_upload(image)
    try:
        return await run_in_threadpool(service.predict_bytes, data)
    except InvalidImageError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc))
    except ModelNotReadyError as exc:
        raise HTTPException(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            f"The {service.spec.crop} prediction model is not loaded on the server. {exc}",
        )
    except Exception:
        log.exception("[%s] Inference failed", service.spec.crop)
        raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "Prediction failed on the server.")
