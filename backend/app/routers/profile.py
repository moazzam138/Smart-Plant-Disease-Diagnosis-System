"""Farmer profile (name, location, avatar initial) for the Home and Profile screens.
Crop-independent, scoped to the caller (Bearer token or X-Device-Id)."""
from fastapi import APIRouter, Depends

from app.core.owner import Owner, require_owner
from app.core.security import require_db
from app.schemas_cucumber import Profile, ProfileUpdate
from app.services import profile_service

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("", response_model=Profile, summary="Your profile (empty fields if unset)")
def get_profile(owner: Owner = Depends(require_owner), db=Depends(require_db)):
    return profile_service.get_profile(db, owner)


@router.patch("", response_model=Profile, summary="Change your name and/or location")
def update_profile(
    body: ProfileUpdate, owner: Owner = Depends(require_owner), db=Depends(require_db)
):
    return profile_service.update_profile(db, owner, body.model_dump(exclude_unset=True))
