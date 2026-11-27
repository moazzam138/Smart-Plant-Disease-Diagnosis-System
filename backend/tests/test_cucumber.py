"""Cucumber API tests: the contract the mobile app's cucumber module relies on.
Run from the backend folder:  python -m pytest -v tests/test_cucumber.py"""
import csv
import io
import json
import re
import uuid
from datetime import datetime, timedelta, timezone

import pytest

from app import database
from app.config import settings
from app.data.cucumber_diseases import (
    CUCUMBER_DISEASES,
    MOCK_CLASSES,
    SEVERITIES,
    canonical_key,
    disease_key,
    display_name,
)
from app.services import cucumber_analytics, cucumber_risk, cucumber_service
from app.services.inference import MISSING_IMAGE_MESSAGE
from tests.conftest import FIXTURES, make_image

PATH = "/predict/cucumber"
CUCUMBER_LABELS = json.loads((FIXTURES / "cucumber_class_names.json").read_text())

# Field names of the app's TypeScript types (mobile/src/cucumber/types/cucumber.ts).
SAVED_PREDICTION_KEYS = {
    "id", "disease", "scientificName", "label", "confidence", "severity", "model", "source",
    "isHealthy", "symptoms", "causes", "treatment", "prevention", "notes", "imageUri", "createdAt",
    "severityStatus", "affectedAreaPercent",
}
DISEASE_INFO_KEYS = {
    "key", "displayName", "scientificName", "type", "severityDefault", "description",
    "symptoms", "causes", "management", "prevention",
}
APP_STATS_KEYS = {"totalScans", "diseasesDetected", "healthyPlantsCount", "healthyPercentage", "activeAlerts"}
# Keys in the app's cucumberDiseases.ts
APP_DISEASE_KEYS = {
    "powdery_mildew", "downy_mildew", "anthracnose", "angular_leaf_spot",
    "cucumber_mosaic_virus", "healthy",
}


def device() -> dict:
    """A fresh X-Device-Id header, so every test owns its own data."""
    return {"X-Device-Id": f"test-{uuid.uuid4().hex[:16]}"}


def upload(client, data=None, name="leaf.png", ctype="image/png", crop="cucumber", headers=None):
    form = {"crop": crop} if crop is not None else {}
    return client.post(
        PATH,
        files={"image": (name, make_image() if data is None else data, ctype)},
        data=form,
        headers=headers or {},
    )


def tomato_upload(client, headers=None):
    return client.post("/predict", files={"image": ("l.png", make_image(), "image/png")},
                       headers=headers or {})


def register(client, email):
    r = client.post("/auth/register", json={"email": email, "password": "secret123"})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def app_normalise(key: str) -> str:
    """What cucumberPredictionService does to `disease` before its lookup."""
    return re.sub(r"[\s-]+", "_", key.lower())


def insert_scans(owner_fields: dict, specs: list[tuple[str, timedelta]]):
    """Insert saved scans directly: (disease key, age) pairs."""
    now = datetime.now(timezone.utc)
    docs = []
    for key, age in specs:
        info = CUCUMBER_DISEASES[key]
        docs.append({
            **owner_fields, "disease_key": key, "label": key, "display_name": info["display_name"],
            "scientific_name": info["scientific_name"], "confidence": 0.9,
            "severity": info["severity_default"], "model": "m", "is_healthy": key == "healthy",
            "is_mock": False, "top_predictions": [], "notes": None, "created_at": now - age,
        })
    database.get_db()[cucumber_service.COLLECTION].insert_many(docs)


def device_owner(headers: dict) -> dict:
    return {"user_id": None, "device_id": headers["X-Device-Id"]}


# ---------------- predict: contract ----------------
@pytest.mark.parametrize("fmt,ctype", [("PNG", "image/png"), ("JPEG", "image/jpeg"), ("WEBP", "image/webp")])
def test_predict_returns_app_contract(client, fmt, ctype):
    r = upload(client, make_image(fmt), name=f"leaf.{fmt.lower()}", ctype=ctype)
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["label"] in CUCUMBER_LABELS
    assert body["disease"] == disease_key(body["label"])
    assert app_normalise(body["disease"]) == body["disease"]  # survives the app's lookup
    assert body["display_name"] == display_name(body["label"])
    assert 0.0 <= body["confidence"] <= 1.0
    assert body["severity"] in SEVERITIES
    assert body["model"] == "test-cucumber-model"
    assert body["source"] == "api" and body["is_mock"] is False
    assert body["crop"] == "cucumber" and body["status"] == "success"
    assert body["is_healthy"] == (body["disease"] == "healthy")
    tops = body["top_predictions"]
    assert len(tops) == settings.TOP_K and tops[0]["label"] == body["label"]
    assert all(t["label"] in CUCUMBER_LABELS for t in tops)
    assert body["saved"] is True and body["prediction_id"]


def test_crop_field_is_optional_but_must_be_cucumber(client):
    assert upload(client, crop=None).status_code == 200
    assert upload(client, crop="Cucumber").status_code == 200
    r = upload(client, crop="tomato")
    assert r.status_code == 400 and "/predict" in r.json()["detail"]


def test_missing_image_is_400(client):
    r = client.post(PATH, data={"crop": "cucumber"})
    assert r.status_code == 400 and r.json()["detail"] == MISSING_IMAGE_MESSAGE


def test_bad_uploads(client):
    assert upload(client, b"hello", name="a.txt", ctype="text/plain").status_code == 415
    assert upload(client, b"\x89PNG not really", ctype="image/png").status_code == 400
    assert upload(client, b"", ctype="image/png").status_code == 400


def test_malformed_device_id_is_400(client):
    assert upload(client, headers={"X-Device-Id": "x"}).status_code == 400
    assert client.get("/cucumber/predictions", headers={"X-Device-Id": "bad id!"}).status_code == 400


def test_cucumber_and_tomato_models_are_independent(client):
    cuc = upload(client).json()
    tom = tomato_upload(client).json()
    assert cuc["label"].startswith("Cucumber___") and tom["disease"].startswith("Tomato___")
    health = client.get("/health").json()
    assert health["cucumber_model"]["loaded"] is True
    assert health["cucumber_model"]["name"] == "test-cucumber-model"
    assert health["model"]["name"] == "test-model"


def test_missing_cucumber_model_is_503_and_tomato_still_works(client_no_cucumber_model):
    c = client_no_cucumber_model
    health = c.get("/health").json()
    assert health["status"] == "ok" and health["cucumber_model"]["loaded"] is False
    r = upload(c)
    assert r.status_code == 503 and "cucumber" in r.json()["detail"]
    assert upload(c, b"junk").status_code == 400  # bad input is still bad input
    assert tomato_upload(c).status_code == 200
    info = c.get("/cucumber/model").json()
    assert info["loaded"] is False and info["error"]


def test_predict_works_without_database(client_no_db):
    r = upload(client_no_db)
    assert r.status_code == 200 and r.json()["saved"] is False
    for path in ("/cucumber/predictions", "/cucumber/stats", "/cucumber/insights"):
        assert client_no_db.get(path).status_code == 503


# ---------------- mock model ----------------
def test_mock_mode_is_labelled_as_mock(client_cucumber_mock):
    me = device()
    body = upload(client_cucumber_mock, headers=me).json()
    assert body["label"] in MOCK_CLASSES
    assert body["source"] == "mock" and body["is_mock"] is True and body["model"] == "mock"
    assert body["notes"] == cucumber_service.MOCK_NOTE
    item = client_cucumber_mock.get("/cucumber/predictions", headers=me).json()["items"][0]
    assert item["source"] == "mock"


def test_mock_is_repeatable_per_photo_and_covers_every_class(client_cucumber_mock):
    img = make_image()
    assert upload(client_cucumber_mock, img).json()["label"] == upload(client_cucumber_mock, img).json()["label"]
    seen = {
        upload(client_cucumber_mock, make_image(color=(i * 7 % 256, 120, i * 13 % 256))).json()["disease"]
        for i in range(60)
    }
    assert seen == APP_DISEASE_KEYS  # all 6, not just the 4 the app's demo used


def test_model_info_reports_real_coverage(client):
    info = client.get("/cucumber/model").json()
    assert [c["label"] for c in info["classes"]] == CUCUMBER_LABELS
    assert info["diseasesCovered"] == len(CUCUMBER_LABELS) - 1
    unknown = {c["key"] for c in info["classes"] if not c["hasReference"]}
    assert unknown == {"bacterial_wilt", "belly_rot", "gummy_stem_blight", "pythium_fruit_rot"}


def test_mock_model_info(client_cucumber_mock):
    info = client_cucumber_mock.get("/cucumber/model").json()
    assert info["isMock"] is True and info["diseasesCovered"] == 5
    assert all(c["hasReference"] for c in info["classes"])


# ---------------- history ----------------
def test_history_matches_app_saved_prediction_shape(client):
    me = device()
    pred = upload(client, headers=me).json()
    listing = client.get("/cucumber/predictions", headers=me).json()
    assert listing["total"] == 1
    item = listing["items"][0]
    assert set(item) == SAVED_PREDICTION_KEYS and item["id"] == pred["prediction_id"]
    assert item["disease"] == pred["display_name"]
    assert item["label"] == pred["disease"]
    assert item["confidence"] == round(pred["confidence"] * 100, 1)  # app stores a percentage
    assert item["severity"] == pred["severity"] and item["isHealthy"] == pred["is_healthy"]
    assert item["source"] == "api" and item["imageUri"] is None
    assert client.get(f"/cucumber/predictions/{item['id']}", headers=me).json() == item


def test_new_device_starts_with_empty_history(client):
    assert client.get("/cucumber/predictions", headers=device()).json() == {"total": 0, "items": []}


def test_each_device_sees_only_its_own_scans(client):
    a, b = device(), device()
    scan = upload(client, headers=a).json()["prediction_id"]
    upload(client)  # anonymous, no device
    assert client.get("/cucumber/predictions", headers=a).json()["total"] == 1
    assert client.get("/cucumber/predictions", headers=b).json()["total"] == 0
    assert client.get(f"/cucumber/predictions/{scan}", headers=b).status_code == 404
    assert client.get(f"/cucumber/predictions/{scan}").status_code == 404


def test_logged_in_history_is_newest_first_and_separate_from_tomato(client):
    me = register(client, "cuc-farmer@example.com")
    first = upload(client, headers=me).json()["prediction_id"]
    second = upload(client, headers=me).json()["prediction_id"]
    tomato_upload(client, headers=me)
    mine = client.get("/cucumber/predictions", headers=me).json()
    assert [i["id"] for i in mine["items"]] == [second, first]
    assert client.get("/predictions", headers=me).json()["total"] == 1  # tomato kept apart
    assert client.get("/cucumber/predictions/not-an-id", headers=me).status_code == 404


def test_device_can_delete_and_clear_its_own_scans(client):
    me, other = device(), device()
    one = upload(client, headers=me).json()["prediction_id"]
    upload(client, headers=me)
    upload(client, headers=other)

    assert client.delete(f"/cucumber/predictions/{one}").status_code == 401
    assert client.delete(f"/cucumber/predictions/{one}", headers=other).status_code == 404
    assert client.delete(f"/cucumber/predictions/{one}", headers=me).status_code == 204
    assert client.get("/cucumber/predictions", headers=me).json()["total"] == 1

    assert client.delete("/cucumber/predictions").status_code == 401
    assert client.delete("/cucumber/predictions", headers=me).status_code == 204
    assert client.get("/cucumber/predictions", headers=me).json()["total"] == 0
    assert client.get("/cucumber/predictions", headers=other).json()["total"] == 1


def test_clear_leaves_tomato_history_alone(client):
    me = register(client, "cuc-cleaner@example.com")
    upload(client, headers=me)
    tomato_upload(client, headers=me)
    assert client.delete("/cucumber/predictions", headers=me).status_code == 204
    assert client.get("/predictions", headers=me).json()["total"] == 1


def test_export_csv(client):
    me = device()
    pred = upload(client, headers=me).json()
    r = client.get("/cucumber/predictions/export", headers=me)
    assert r.status_code == 200 and r.headers["content-type"].startswith("text/csv")
    assert "attachment" in r.headers["content-disposition"]
    rows = list(csv.DictReader(io.StringIO(r.text)))
    assert len(rows) == 1
    assert rows[0]["disease_key"] == pred["disease"]
    assert float(rows[0]["confidence_pct"]) == round(pred["confidence"] * 100, 1)


# ---------------- stats (Home) ----------------
def test_stats_empty_state(client):
    stats = client.get("/cucumber/stats", headers=device()).json()
    assert APP_STATS_KEYS <= set(stats)
    assert stats == {"totalScans": 0, "diseasesDetected": 0, "healthyPlantsCount": 0,
                     "healthyPercentage": 100, "activeAlerts": 0, "newThisWeek": 0,
                     "topDisease": None, "healthStatus": "No data"}


def test_stats_and_badges_are_computed_from_scans(client):
    me = device()
    day = timedelta(days=1)
    insert_scans(device_owner(me), [
        ("healthy", day), ("healthy", 2 * day), ("healthy", 3 * day),
        ("powdery_mildew", day), ("powdery_mildew", 10 * day),
        ("downy_mildew", 2 * day),          # Severe, this week -> active alert
        ("downy_mildew", 20 * day),         # Severe, older -> not active
        ("anthracnose", 40 * day),          # outside the 30-day top-disease window
    ])
    s = client.get("/cucumber/stats", headers=me).json()
    assert s["totalScans"] == 8 and s["diseasesDetected"] == 5 and s["healthyPlantsCount"] == 3
    assert s["healthyPercentage"] == 38
    assert s["newThisWeek"] == 5
    assert s["activeAlerts"] == 1
    assert s["topDisease"]["count"] == 2 and s["topDisease"]["key"] in {"powdery_mildew", "downy_mildew"}
    assert s["healthStatus"] == "Critical"


@pytest.mark.parametrize("total,pct,alerts,expected", [
    (0, 100, 0, "No data"), (10, 90, 0, "Optimal"), (10, 90, 1, "Attention"),
    (10, 50, 0, "Attention"), (10, 49, 0, "Critical"),
])
def test_health_status_rule(total, pct, alerts, expected):
    assert cucumber_analytics._health_status(total, pct, alerts) == expected


# ---------------- insights ----------------
def test_insights_empty_state(client):
    r = client.get("/cucumber/insights", headers=device()).json()
    assert r["periodDays"] == 30
    assert len(r["weekly"]) == 7 and all(p["scans"] == 0 for p in r["weekly"])
    assert r["distribution"] == []
    assert r["trends"] == {"scansChangePct": None, "healthyChangePoints": None,
                           "pressure": "None", "topSevereDisease": None}
    assert r["recommendation"]["title"] == "Start scanning"


def test_insights_are_computed_from_scans(client):
    me = device()
    day = timedelta(days=1)
    insert_scans(device_owner(me), [
        ("healthy", timedelta(hours=1)), ("healthy", timedelta(hours=2)),
        ("downy_mildew", timedelta(hours=3)), ("downy_mildew", 2 * day),
        ("healthy", 8 * day), ("powdery_mildew", 9 * day),   # last week: 50% healthy
        ("healthy", 40 * day),                                # previous 30-day period
    ])
    r = client.get("/cucumber/insights?days=30", headers=me).json()
    today = r["weekly"][-1]
    assert today["date"] == datetime.now(timezone.utc).date().isoformat()
    assert sum(p["scans"] for p in r["weekly"]) == 4
    assert [(d["key"], d["count"]) for d in r["distribution"]] == [
        ("healthy", 3), ("downy_mildew", 2), ("powdery_mildew", 1)]
    assert r["trends"]["scansChangePct"] == 500            # 6 vs 1
    assert r["trends"]["healthyChangePoints"] == 0          # 50% vs 50%
    assert r["trends"]["pressure"] == "High"                # 3 of 6 diseased = 50%
    assert r["trends"]["topSevereDisease"] == "Downy Mildew"
    rec = r["recommendation"]
    assert rec["diseaseKey"] == "downy_mildew"
    assert CUCUMBER_DISEASES["downy_mildew"]["management"][0] in rec["text"]


def test_insights_weekly_uses_caller_time_zone(client):
    me = device()
    insert_scans(device_owner(me), [("healthy", timedelta(minutes=1))])
    r = client.get("/cucumber/insights?tz_offset_minutes=330", headers=me).json()
    local_today = (datetime.now(timezone.utc) + timedelta(minutes=330)).date().isoformat()
    assert r["weekly"][-1]["date"] == local_today and r["weekly"][-1]["scans"] == 1


def test_insights_validates_period(client):
    assert client.get("/cucumber/insights?days=3").status_code == 422


# ---------------- risk ----------------
def test_risk_rules():
    downy = cucumber_risk.estimate(18, 92, 8)
    assert downy["overall"] == "High"
    assert {r["key"]: r["level"] for r in downy["risks"]}["downy_mildew"] == "High"
    powdery = {r["key"]: r["level"] for r in cucumber_risk.estimate(25, 60)["risks"]}
    assert powdery["powdery_mildew"] == "High" and powdery["downy_mildew"] == "Low"
    assert cucumber_risk.estimate(5, 30)["overall"] == "Low"


def test_risk_endpoint_uses_farm_humidity_threshold(client):
    me = device()
    r = client.get("/cucumber/risk?temperature_c=20&humidity_pct=85", headers=me).json()
    assert r["humidityAlert"] is True and r["basis"]              # default threshold 80%
    client.patch("/cucumber/farm-settings", json={"humidityThresholdPct": 90}, headers=me)
    assert client.get("/cucumber/risk?temperature_c=20&humidity_pct=85", headers=me).json()["humidityAlert"] is False
    client.patch("/cucumber/farm-settings", json={"humidityAlertsEnabled": False}, headers=me)
    assert client.get("/cucumber/risk?temperature_c=20&humidity_pct=99", headers=me).json()["humidityAlert"] is False
    assert client.get("/cucumber/risk?temperature_c=20&humidity_pct=150").status_code == 422


# ---------------- profile + farm settings ----------------
def test_profile_defaults_and_update(client):
    me = device()
    assert client.get("/profile").status_code == 401
    p = client.get("/profile", headers=me).json()
    assert p["name"] is None and p["avatarInitial"] == "F"
    p = client.patch("/profile", json={"name": "  asha  ", "location": "Pune"}, headers=me).json()
    assert p["name"] == "asha" and p["avatarInitial"] == "A" and p["location"] == "Pune"
    client.patch("/profile", json={"location": "Nashik"}, headers=me)
    p = client.get("/profile", headers=me).json()
    assert p["name"] == "asha" and p["location"] == "Nashik"       # partial update keeps name
    assert client.get("/profile", headers=device()).json()["name"] is None  # other device untouched


def test_farm_settings_defaults_update_and_validation(client):
    me = device()
    s = client.get("/cucumber/farm-settings", headers=me).json()
    assert s == {"plotSizeAcres": None, "setupType": None, "irrigationMethod": None,
                 "humidityAlertsEnabled": True, "humidityThresholdPct": 80, "updatedAt": None}
    s = client.patch("/cucumber/farm-settings", headers=me, json={
        "plotSizeAcres": 2.5, "setupType": "Trellis", "irrigationMethod": "drip"}).json()
    assert s["plotSizeAcres"] == 2.5 and s["irrigationMethod"] == "drip" and s["updatedAt"]
    assert s["humidityThresholdPct"] == 80
    assert client.patch("/cucumber/farm-settings", headers=me, json={"irrigationMethod": "rain dance"}).status_code == 422
    assert client.patch("/cucumber/farm-settings", headers=me, json={"plotSizeAcres": -1}).status_code == 422
    assert client.get("/cucumber/farm-settings").status_code == 401


# ---------------- disease reference ----------------
def test_disease_endpoints_match_app_data(client):
    all_ = client.get("/cucumber/diseases").json()
    assert {d["key"] for d in all_} == APP_DISEASE_KEYS
    assert all(set(d) == DISEASE_INFO_KEYS for d in all_)
    one = client.get("/cucumber/diseases/Cucumber___Downy_mildew").json()
    assert one["key"] == "downy_mildew" and one["severityDefault"] == "Severe"
    assert client.get("/cucumber/diseases/powdery_mildew").json()["displayName"] == "Powdery Mildew"
    assert client.get("/cucumber/diseases/not-a-disease").status_code == 404


@pytest.mark.parametrize("label,key", [
    ("Cucumber___Powdery_mildew", "powdery_mildew"),
    ("Powdery Mildew", "powdery_mildew"),
    ("downy_mildew", "downy_mildew"),
    ("Cucumber___Cucumber_mosaic_virus", "cucumber_mosaic_virus"),
    ("CMV", "cucumber_mosaic_virus"),
    ("Angular Leaf Spot", "angular_leaf_spot"),
    ("Anthracnose", "anthracnose"),
    ("Cucumber___healthy", "healthy"),
    ("Fresh Leaf", "healthy"),
    ("Healthy Cucumber Leaf", "healthy"),
])
def test_label_mapping(label, key):
    assert canonical_key(label) == key
    assert disease_key(label) == key


class FakeService:
    model_name, is_mock = "m", False


def _raw(label, confidence):
    return {"disease": label, "display_name": display_name(label), "confidence": confidence,
            "top_predictions": [], "inference_ms": 1.0, "image_width": 64, "image_height": 64}


def test_unknown_label_is_reported_honestly():
    result = cucumber_service.build_prediction(_raw("Cucumber___Gummy_stem_blight", 0.8), FakeService())
    assert result["disease"] == "gummy_stem_blight"
    assert result["display_name"] == "Gummy Stem Blight"
    assert result["severity"] == "Unknown" and result["is_healthy"] is False
    assert result["symptoms"] == [] and result["treatment"] == []


def test_low_confidence_adds_a_note():
    result = cucumber_service.build_prediction(_raw("Cucumber___Anthracnose", 0.3), FakeService())
    assert result["notes"] == cucumber_service.LOW_CONFIDENCE_NOTE


def test_reference_data_is_complete():
    for key, info in CUCUMBER_DISEASES.items():
        assert info["severity_default"] in SEVERITIES
        for field in ("symptoms", "causes", "management", "prevention"):
            assert info[field], f"{key}.{field} is empty"
