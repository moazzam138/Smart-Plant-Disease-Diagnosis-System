"""Tomato severity estimate: unit tests on synthetic leaves with a KNOWN lesion
area, plus the /predict contract and the real sanity images (when present)."""
import io
from pathlib import Path

import numpy as np
import pytest
from PIL import Image, ImageDraw

from app.config import settings
from app.services import tomato_severity as ts
from app.services.model_service import model_service

BG = (150, 150, 158)      # grey, slightly cool (like the PlantVillage backdrop)
LEAF = (55, 125, 45)      # healthy green
LESION = (115, 75, 35)    # brown necrotic tissue


def synthetic_leaf(lesion_fraction: float, size: int = 256) -> tuple[Image.Image, float]:
    """Green ellipse on grey with brown stripes covering ~lesion_fraction of the leaf.
    Returns the image and the exact affected percentage (ground truth)."""
    img = Image.new("RGB", (size, size), BG)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((30, 50, size - 30, size - 50), fill=255)
    leaf = np.asarray(mask) > 0
    arr = np.asarray(img).copy()
    arr[leaf] = LEAF
    if lesion_fraction > 0:
        ys, xs = np.nonzero(leaf)
        x0, x1 = xs.min(), xs.max()
        cut = x0 + (x1 - x0) * lesion_fraction  # leftmost band of the leaf
        # choose the column cut so the lesion covers the requested fraction of leaf area
        cols = np.sort(xs)
        cut = cols[min(len(cols) - 1, int(lesion_fraction * len(cols)))]
        lesion = leaf & (np.arange(size)[None, :] < cut)
        arr[lesion] = LESION
        truth = 100.0 * lesion.sum() / leaf.sum()
    else:
        truth = 0.0
    return Image.fromarray(arr), truth


# ---------------- measurement accuracy ----------------
@pytest.mark.parametrize("fraction", [0.0, 0.05, 0.2, 0.45])
def test_measured_area_matches_ground_truth(fraction):
    img, truth = synthetic_leaf(fraction)
    m = ts.measure_affected_area(img)
    assert m["affected_percent"] is not None
    assert abs(m["affected_percent"] - truth) < 3.0, (m, truth)


@pytest.mark.parametrize("fraction,expected", [(0.04, "Mild"), (0.2, "Moderate"), (0.45, "Severe")])
def test_grading_uses_area_not_confidence(fraction, expected):
    img, _ = synthetic_leaf(fraction)
    # identical (high) confidence for all three: only the leaf area changes the grade
    r = ts.assess_tomato_severity(img, "Tomato___Early_blight", 0.99)
    assert r["severity_status"] == "assessed"
    assert r["severity"] == expected
    assert 0 <= r["affected_area_percent"] <= 100


def test_enclosed_dark_lesion_counts_as_leaf_area():
    img, _ = synthetic_leaf(0.0)
    ImageDraw.Draw(img).ellipse((110, 110, 150, 150), fill=(20, 18, 15))  # near-black spot
    r = ts.assess_tomato_severity(img, "Tomato___Late_blight", 0.95)
    assert r["severity_status"] == "assessed"
    assert r["affected_area_percent"] > 3


def test_thresholds_are_configurable(monkeypatch):
    img, _ = synthetic_leaf(0.2)
    monkeypatch.setattr(settings, "SEVERITY_MODERATE_MAX_PERCENT", 15.0)
    assert ts.assess_tomato_severity(img, "Tomato___Early_blight", 0.99)["severity"] == "Severe"


# ---------------- unavailable / not applicable ----------------
def test_healthy_is_not_applicable():
    img, _ = synthetic_leaf(0.0)
    r = ts.assess_tomato_severity(img, "Tomato___healthy", 0.99)
    assert r == {**r, "severity": None, "severity_status": "not_applicable", "affected_area_percent": None}


@pytest.mark.parametrize("label", ["Tomato___Tomato_Yellow_Leaf_Curl_Virus", "Tomato___Tomato_mosaic_virus"])
def test_viral_classes_are_not_graded(label):
    img, _ = synthetic_leaf(0.3)
    r = ts.assess_tomato_severity(img, label, 0.99)
    assert r["severity_status"] == "unavailable" and r["severity"] is None
    assert "not supported" in r["severity_note"]


def test_unknown_class_is_unavailable():
    img, _ = synthetic_leaf(0.3)
    r = ts.assess_tomato_severity(img, "Something_else", 0.99)
    assert r["severity_status"] == "unavailable" and r["severity"] is None


def test_low_confidence_is_unavailable():
    img, _ = synthetic_leaf(0.3)
    r = ts.assess_tomato_severity(img, "Tomato___Early_blight", 0.3)
    assert r["severity_status"] == "unavailable" and r["severity"] is None


def test_no_leaf_in_photo_is_unavailable():
    img = Image.new("RGB", (256, 256), BG)
    r = ts.assess_tomato_severity(img, "Tomato___Early_blight", 0.99)
    assert r["severity_status"] == "unavailable" and r["affected_area_percent"] is None


def test_dark_photo_is_unavailable():
    img, _ = synthetic_leaf(0.2)
    img = Image.eval(img, lambda v: v // 8)
    r = ts.assess_tomato_severity(img, "Tomato___Early_blight", 0.99)
    assert r["severity_status"] == "unavailable"


def test_analysis_failure_never_raises(monkeypatch):
    def boom(_):
        raise RuntimeError("x")
    monkeypatch.setattr(ts, "measure_affected_area", boom)
    img, _ = synthetic_leaf(0.2)
    r = ts.assess_tomato_severity(img, "Tomato___Early_blight", 0.99)
    assert r["severity_status"] == "unavailable" and r["severity"] is None


# ---------------- API contract ----------------
def _png(img: Image.Image) -> bytes:
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_predict_returns_consistent_severity_fields(client):
    img, _ = synthetic_leaf(0.2)
    r = client.post("/predict", files={"image": ("leaf.png", _png(img), "image/png")})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["severity_status"] in {"assessed", "unavailable", "not_applicable"}
    assert isinstance(body["severity_note"], str) and body["severity_note"]
    if body["severity_status"] == "assessed":
        assert body["severity"] in {"Mild", "Moderate", "Severe"}
        assert 0 <= body["affected_area_percent"] <= 100
    else:
        assert body["severity"] is None and body["affected_area_percent"] is None
    # saved history record carries the same severity
    rec = client.get(f"/predictions/{body['prediction_id']}").json()
    assert rec["severity"] == body["severity"]
    assert rec["severity_status"] == body["severity_status"]


def test_predict_severity_assessed_for_lesion_class(client, monkeypatch):
    """Force a confident Early Blight top-1 to check the 'assessed' path end to end."""
    real = model_service.predict_bytes

    def fake(data):
        out = real(data)
        out.update(disease="Tomato___Early_blight", display_name="Early Blight", confidence=0.97)
        return out

    monkeypatch.setattr(model_service, "predict_bytes", fake)
    img, _ = synthetic_leaf(0.45)
    body = client.post("/predict", files={"image": ("leaf.png", _png(img), "image/png")}).json()
    assert body["severity_status"] == "assessed"
    assert body["severity"] == "Severe"
    assert body["confidence"] == 0.97  # confidence is untouched by severity


# ---------------- real images (skipped if the folder is absent) ----------------
SANITY = Path(__file__).resolve().parent.parent / "sanity_images"


@pytest.mark.skipif(not SANITY.exists(), reason="sanity_images not present")
def test_real_healthy_leaves_measure_near_zero():
    files = sorted((SANITY / "Tomato___healthy").glob("*"))[:5]
    assert files
    for f in files:
        m = ts.measure_affected_area(Image.open(f).convert("RGB"))
        assert m["affected_percent"] is not None and m["affected_percent"] < 5, (f.name, m)


def test_low_confidence_healthy_is_not_reported_as_healthy():
    img, _ = synthetic_leaf(0.3)
    r = ts.assess_tomato_severity(img, "Tomato___healthy", 0.38)
    assert r["severity_status"] == "unavailable"
