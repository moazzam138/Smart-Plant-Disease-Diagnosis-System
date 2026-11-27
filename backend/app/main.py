"""Smart Tomato backend - FastAPI entry point.

Start (from the backend folder):  uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
"""
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app import database
from app.config import settings
from app.data.cucumber_diseases import CUCUMBER_DISEASES
from app.data.diseases import DISEASES
from app.routers import auth, cucumber, diseases, health, predict, predictions, profile
from app.routers.health import VERSION
from app.services.inference import MISSING_IMAGE_MESSAGE
from app.services.model_service import cucumber_model_service, model_service

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

# Upload endpoints where a missing 'image' field becomes a plain 400.
PREDICT_PATHS = {"/predict", "/api/predictions/analyze", cucumber.PREDICT_PATH, cucumber.SEVERITY_PATH}


def _seed_diseases() -> None:
    """Keep the disease collections in sync with the reference data."""
    db = database.get_db()
    if db is None:
        return
    now = datetime.now(timezone.utc)
    for collection, reference in (("diseases", DISEASES), ("cucumber_diseases", CUCUMBER_DISEASES)):
        for key, info in reference.items():
            db[collection].update_one(
                {"key": key}, {"$set": {"key": key, **info, "updated_at": now}}, upsert=True
            )


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.JWT_SECRET.startswith("change-me"):
        logging.getLogger("smart_tomato").warning("JWT_SECRET is the default value - set it in backend/.env")
    model_service.load()  # load ONCE at startup, not per request
    cucumber_model_service.load()  # a missing cucumber model only disables /predict/cucumber
    database.connect()  # optional; never blocks startup
    try:
        _seed_diseases()
    except Exception as exc:
        logging.getLogger("smart_tomato").warning("Could not seed diseases: %s", exc)
    yield
    database.close()


app = FastAPI(
    title="Smart Tomato Backend (Tomato + Cucumber)",
    version=VERSION,
    description=(
        "Tomato and cucumber leaf disease diagnosis API.\n\n"
        "**Tomato:** `POST /predict` · **Cucumber:** `POST /predict/cucumber`, both with a "
        "leaf photo in the multipart field `image`.\n\n"
        "Model accuracy figures come from the controlled PlantVillage test set and are "
        "not a measure of real field performance."
    ),
    lifespan=lifespan,
)

@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    """/predict: a missing or non-file 'image' field is a plain 400 with one clear
    message (what the mobile app shows). Everything else keeps FastAPI's 422."""
    if request.url.path in PREDICT_PATHS and any(
        "image" in (err.get("loc") or ()) for err in exc.errors()
    ):
        return JSONResponse(status_code=400, content={"detail": MISSING_IMAGE_MESSAGE})
    return await request_validation_exception_handler(request, exc)


origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins or ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(predict.router)
app.include_router(predictions.router)
app.include_router(diseases.router)
app.include_router(auth.router)
app.include_router(cucumber.router)
app.include_router(profile.router)
