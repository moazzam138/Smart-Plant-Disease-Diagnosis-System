"""Cucumber disease reference (Result, Treatment and Cucumber Library screens)."""
from fastapi import APIRouter, HTTPException, status

from app.data.cucumber_diseases import CUCUMBER_DISEASES, disease_info
from app.schemas_cucumber import CucumberDiseaseInfo

router = APIRouter(prefix="/cucumber/diseases", tags=["cucumber: reference"])


@router.get("", response_model=list[CucumberDiseaseInfo], summary="All cucumber diseases with advice")
def list_diseases():
    return [{"key": k, **v} for k, v in CUCUMBER_DISEASES.items()]


@router.get(
    "/{label}", response_model=CucumberDiseaseInfo, summary="One disease by key, raw label or name"
)
def get_disease(label: str):
    info = disease_info(label)
    if info is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"Unknown cucumber disease '{label}'.")
    return info
