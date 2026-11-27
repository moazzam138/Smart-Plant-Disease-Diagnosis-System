"""Numbers for the Home and Insights screens, model coverage, and risk estimate."""
from typing import Optional

from fastapi import APIRouter, Depends, Query

from app import database
from app.core.owner import Owner, get_owner
from app.core.security import require_db
from app.data.cucumber_diseases import HEALTHY_KEY, canonical_key, disease_key, display_name
from app.schemas_cucumber import (
    CucumberInsights,
    CucumberModelInfo,
    CucumberOverviewStats,
    CucumberRiskResponse,
)
from app.services import cucumber_analytics, cucumber_risk, profile_service
from app.services.model_service import cucumber_model_service

router = APIRouter(prefix="/cucumber", tags=["cucumber: dashboard"])


@router.get("/stats", response_model=CucumberOverviewStats, summary="Home overview cards and badges")
def stats(owner: Owner = Depends(get_owner), db=Depends(require_db)):
    return cucumber_analytics.overview_stats(db, owner.query)


@router.get("/insights", response_model=CucumberInsights, summary="Everything the Insights screen shows")
def insights(
    days: int = Query(30, ge=7, le=365, description="Period length ('Last 30 Days')"),
    tz_offset_minutes: int = Query(
        0, ge=-720, le=840, description="Caller's UTC offset for the weekly chart, e.g. 330 for India"
    ),
    owner: Owner = Depends(get_owner),
    db=Depends(require_db),
):
    return cucumber_analytics.insights(db, owner.query, days, tz_offset_minutes)


@router.get(
    "/model",
    response_model=CucumberModelInfo,
    summary="Classes the loaded cucumber model can return ('N Diseases Covered')",
)
def model_info():
    svc = cucumber_model_service
    classes = [
        {
            "label": label,
            "key": disease_key(label),
            "display_name": display_name(label),
            "is_healthy": disease_key(label) == HEALTHY_KEY,
            "has_reference": canonical_key(label) is not None,
        }
        for label in svc.class_names
    ]
    return {
        "loaded": svc.loaded,
        "is_mock": svc.is_mock,
        "name": svc.model_name,
        "diseases_covered": sum(not c["is_healthy"] for c in classes),
        "classes": classes,
        "error": svc.error,
    }


@router.get("/risk", response_model=CucumberRiskResponse, summary="Mildew risk for given weather")
def risk(
    temperature_c: float = Query(..., ge=-20, le=60),
    humidity_pct: float = Query(..., ge=0, le=100),
    leaf_wet_hours: Optional[float] = Query(None, ge=0, le=24),
    owner: Owner = Depends(get_owner),
):
    """Rule-based estimate from current or forecast conditions supplied by the
    caller (not a weather forecast). `humidityAlert` uses the owner's saved
    alert threshold (default 80%) when humidity alerts are on."""
    threshold = 80
    db = database.get_db()
    if db is not None and owner.is_identified:
        farm = profile_service.get_farm_settings(db, owner, "cucumber")
        threshold = farm["humidity_threshold_pct"] if farm["humidity_alerts_enabled"] else None
    return cucumber_risk.estimate(temperature_c, humidity_pct, leaf_wet_hours, threshold)
