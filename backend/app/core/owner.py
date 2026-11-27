"""Who owns a cucumber scan, profile or farm setting.

The app has no login screen yet, so a request is scoped by, in order:
  1. a valid Bearer token  -> that user's data
  2. an `X-Device-Id` header -> that device's data (the app generates a random
     id once, stores it, and sends it on every request)
  3. neither                 -> shared anonymous data (read-only use only)

Changing data that belongs to someone (delete, clear, profile, farm settings)
needs 1 or 2.
"""
import re
from dataclasses import dataclass
from typing import Optional

from fastapi import Depends, Header, HTTPException, status

from app.core.security import get_optional_user

DEVICE_ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{8,64}$")


@dataclass(frozen=True)
class Owner:
    user_id: Optional[str] = None
    device_id: Optional[str] = None

    @property
    def is_identified(self) -> bool:
        return self.user_id is not None or self.device_id is not None

    @property
    def fields(self) -> dict:
        """Stored on every document the owner creates."""
        return {"user_id": self.user_id, "device_id": self.device_id}

    @property
    def query(self) -> dict:
        """Mongo filter for this owner's documents. A logged-in user sees their
        scans from every device; a device sees only its own anonymous scans."""
        if self.user_id is not None:
            return {"user_id": self.user_id}
        return {"user_id": None, "device_id": self.device_id}


def get_owner(
    user: Optional[dict] = Depends(get_optional_user),
    x_device_id: Optional[str] = Header(
        default=None,
        description="Random per-install id (8-64 chars: letters, digits, '-', '_'). "
        "Scopes data to this device when not logged in.",
    ),
) -> Owner:
    if x_device_id is not None and not DEVICE_ID_PATTERN.match(x_device_id):
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "X-Device-Id must be 8-64 characters: letters, digits, '-' or '_'.",
        )
    return Owner(user_id=str(user["_id"]) if user else None, device_id=x_device_id)


def require_owner(owner: Owner = Depends(get_owner)) -> Owner:
    if not owner.is_identified:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "Send an X-Device-Id header or log in to change saved data.",
        )
    return owner
