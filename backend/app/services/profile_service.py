"""Farmer profile and per-crop farm settings, one document per owner.

Collections:
  profiles       : owner fields + name, location, updated_at
  farm_settings  : owner fields + crop + plot/irrigation/alert settings
"""
from datetime import datetime, timezone
from typing import Optional

from pymongo.database import Database

from app.core.owner import Owner
from app.services.cucumber_service import utc

PROFILES = "profiles"
FARM_SETTINGS = "farm_settings"

FARM_DEFAULTS = {
    "plot_size_acres": None,
    "setup_type": None,
    "irrigation_method": None,
    "humidity_alerts_enabled": True,
    "humidity_threshold_pct": 80,
    "updated_at": None,
}


def _initial(name: Optional[str]) -> str:
    name = (name or "").strip()
    return name[0].upper() if name else "F"


def _upsert(db: Database, collection: str, key: dict, changes: dict) -> dict:
    """Apply only the fields the caller sent; return the stored document."""
    changes = {**changes, "updated_at": datetime.now(timezone.utc)}
    # An upsert seeds the new document with the equality fields of `key`.
    db[collection].update_one(key, {"$set": changes}, upsert=True)
    return db[collection].find_one(key) or {}


def get_profile(db: Database, owner: Owner) -> dict:
    doc = db[PROFILES].find_one(owner.query) or {}
    return _profile_out(doc)


def update_profile(db: Database, owner: Owner, changes: dict) -> dict:
    changes = {k: (v.strip() or None) if isinstance(v, str) else v for k, v in changes.items()}
    return _profile_out(_upsert(db, PROFILES, owner.query, changes))


def _profile_out(doc: dict) -> dict:
    return {
        "name": doc.get("name"),
        "location": doc.get("location"),
        "avatar_initial": _initial(doc.get("name")),
        "updated_at": utc(doc["updated_at"]) if doc.get("updated_at") else None,
    }


def get_farm_settings(db: Database, owner: Owner, crop: str) -> dict:
    doc = db[FARM_SETTINGS].find_one({**owner.query, "crop": crop}) or {}
    return _farm_out(doc)


def update_farm_settings(db: Database, owner: Owner, crop: str, changes: dict) -> dict:
    return _farm_out(_upsert(db, FARM_SETTINGS, {**owner.query, "crop": crop}, changes))


def _farm_out(doc: dict) -> dict:
    out = {k: doc.get(k, default) for k, default in FARM_DEFAULTS.items()}
    if out["updated_at"]:
        out["updated_at"] = utc(out["updated_at"])
    return out
