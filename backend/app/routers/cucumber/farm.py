"""Cucumber farm configuration shown on the Profile screen."""
from fastapi import APIRouter, Depends

from app.core.owner import Owner, require_owner
from app.core.security import require_db
from app.schemas_cucumber import FarmSettings, FarmSettingsUpdate
from app.services import profile_service

router = APIRouter(prefix="/cucumber/farm-settings", tags=["cucumber: farm"])
CROP = "cucumber"


@router.get("", response_model=FarmSettings, summary="Your cucumber farm settings (defaults if unset)")
def get_settings(owner: Owner = Depends(require_owner), db=Depends(require_db)):
    return profile_service.get_farm_settings(db, owner, CROP)


@router.patch("", response_model=FarmSettings, summary="Change some cucumber farm settings")
def update_settings(
    body: FarmSettingsUpdate, owner: Owner = Depends(require_owner), db=Depends(require_db)
):
    """Send only the fields to change, e.g. plotSizeAcres=2.5 and irrigationMethod=drip."""
    changes = body.model_dump(exclude_unset=True)
    return profile_service.update_farm_settings(db, owner, CROP, changes)
