"""Saved cucumber scans, scoped to the caller (token or X-Device-Id)."""
from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.core.owner import Owner, get_owner, require_owner
from app.core.security import require_db
from app.schemas_cucumber import CucumberPredictionList, SavedCucumberPrediction
from app.services import cucumber_service as svc

router = APIRouter(prefix="/cucumber/predictions", tags=["cucumber: history"])

NOT_FOUND = "Cucumber scan not found."


def _object_id(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)


@router.get("", response_model=CucumberPredictionList, summary="List saved scans (newest first)")
def list_predictions(
    limit: int = Query(20, ge=1, le=100),
    skip: int = Query(0, ge=0),
    owner: Owner = Depends(get_owner),
    db=Depends(require_db),
):
    col = db[svc.COLLECTION]
    cursor = col.find(owner.query).sort("created_at", -1).skip(skip).limit(limit)
    return {
        "total": col.count_documents(owner.query),
        "items": [svc.to_saved_record(d) for d in cursor],
    }


# Declared before "/{prediction_id}" so "export" is not read as an id.
@router.get(
    "/export",
    summary="Download scan history as CSV",
    response_class=Response,
    responses={200: {"content": {"text/csv": {}}}},
)
def export_predictions(owner: Owner = Depends(get_owner), db=Depends(require_db)):
    docs = db[svc.COLLECTION].find(owner.query).sort("created_at", -1)
    return Response(
        svc.export_csv(docs),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="cucumber-scans.csv"'},
    )


@router.get("/{prediction_id}", response_model=SavedCucumberPrediction, summary="Get one saved scan")
def get_prediction(prediction_id: str, owner: Owner = Depends(get_owner), db=Depends(require_db)):
    doc = db[svc.COLLECTION].find_one({"_id": _object_id(prediction_id), **owner.query})
    if doc is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)
    return svc.to_saved_record(doc)


@router.delete(
    "/{prediction_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete one of your scans (token or X-Device-Id)",
)
def delete_prediction(
    prediction_id: str, owner: Owner = Depends(require_owner), db=Depends(require_db)
):
    result = db[svc.COLLECTION].delete_one({"_id": _object_id(prediction_id), **owner.query})
    if result.deleted_count == 0:
        raise HTTPException(status.HTTP_404_NOT_FOUND, NOT_FOUND)


@router.delete(
    "",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Clear your cucumber history (tomato history is untouched)",
)
def clear_history(owner: Owner = Depends(require_owner), db=Depends(require_db)):
    db[svc.COLLECTION].delete_many(owner.query)
