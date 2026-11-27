"""Cucumber severity estimate: synthetic leaves with a KNOWN affected area, every
'unavailable' path, and the /predict/cucumber -> history -> CSV contract."""
import csv
import io

import numpy as np
import pytest
from PIL import Image, ImageDraw

from app.services import cucumber_severity as cs
from app.services.model_service import cucumber_model_service

BG = (150, 150, 158)
LEAF = (60, 130, 45)
COLOURS = {
    "lesion": (115, 75, 35),     # brown (anthracnose / angular leaf spot)
    "yellow": (200, 185, 40),    # chlorotic (downy mildew)
    "powder": (225, 228, 222),   # white powdery growth (powdery mildew)
}


def synthetic_leaf(fraction: float, kind: str = "lesion", size: int = 256):
    """Green ellipse on grey; the left `fraction` of the leaf is painted `kind`.
    Returns (image, exact affected percent)."""
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((30, 50, size - 30, size - 50), fill=255)
    leaf = np.asarray(mask) > 0
    arr = np.asarray(Image.new("RGB", (size, size), BG)).copy()
    arr[leaf] = LEAF
    if fraction <= 0:
        return Image.fromarray(arr), 0.0
    cols = np.sort(np.nonzero(leaf)[1])
    cut = cols[min(len(cols) - 1, int(fraction * len(cols)))]
    affected = leaf & (np.arange(size)[None, :] < cut)
    arr[affected] = COLOURS[kind]
    return Image.fromarray(arr), 100.0 * affected.sum() / leaf.sum()


def white_spots(n_spots: int = 6, radius: int = 14):
    """Green leaf with enclosed white powdery spots (typical powdery mildew)."""
    img, _ = synthetic_leaf(0.0)
    d = ImageDraw.Draw(img)
    for i in range(n_spots):
        cx, cy = 80 + (i % 3) * 45, 100 + (i // 3) * 50
        d.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=COLOURS["powder"])
    return img


# ---------------- measurement ----------------
@pytest.mark.parametrize("kind,label", [
    ("lesion", "Cucumber___Anthracnose"),
    ("lesion", "Cucumber___Angular_leaf_spot"),
    ("yellow", "Cucumber___Downy_mildew"),
    ("powder", "Cucumber___Powdery_mildew"),
])
@pytest.mark.parametrize("fraction", [0.05, 0.2, 0.45])
def test_percentage_matches_ground_truth(kind, label, fraction):
    img, truth = synthetic_leaf(fraction, kind)
    r = cs.assess_cucumber_severity(img, label, 0.95)
    assert r["severity_status"] == "assessed", r
    assert abs(r["affected_area_percent"] - truth) < 3.0, (r, truth)
    assert r["severity"] == cs.grade(r["affected_area_percent"])


def test_enclosed_powdery_spots_are_counted():
    r = cs.assess_cucumber_severity(white_spots(), "Cucumber___Powdery_mildew", 0.95)
    assert r["severity_status"] == "assessed"
    assert 3 < r["affected_area_percent"] < 20


def test_same_confidence_different_area_gives_different_grade():
    grades = [cs.assess_cucumber_severity(synthetic_leaf(f)[0], "Cucumber___Anthracnose", 0.99)["severity"]
              for f in (0.04, 0.2, 0.45)]
    assert grades == ["Mild", "Moderate", "Severe"]


def test_healthy_leaf_measures_near_zero():
    m = cs.measure_affected_area(synthetic_leaf(0.0)[0], powdery=True)
    assert m["affected_percent"] < 1


# ---------------- unavailable / not applicable ----------------
def test_healthy_is_not_applicable():
    r = cs.assess_cucumber_severity(synthetic_leaf(0.0)[0], "Cucumber___healthy", 0.99)
    assert r["severity_status"] == "not_applicable" and r["severity"] is None


def test_mosaic_virus_is_not_graded():
    r = cs.assess_cucumber_severity(synthetic_leaf(0.3)[0], "Cucumber___Cucumber_mosaic_virus", 0.99)
    assert r["severity_status"] == "unavailable" and "not supported" in r["severity_note"]


@pytest.mark.parametrize("label", ["Cucumber___Belly_rot", "Cucumber___Bacterial_wilt", "Cucumber___Gummy_stem_blight"])
def test_classes_without_leaf_model_are_not_graded(label):
    r = cs.assess_cucumber_severity(synthetic_leaf(0.3)[0], label, 0.99)
    assert r["severity_status"] == "unavailable" and r["affected_area_percent"] is None


def test_low_confidence_is_unavailable():
    r = cs.assess_cucumber_severity(synthetic_leaf(0.3)[0], "Cucumber___Anthracnose", 0.3)
    assert r["severity_status"] == "unavailable"


def test_no_leaf_is_unavailable():
    r = cs.assess_cucumber_severity(Image.new("RGB", (256, 256), BG), "Cucumber___Anthracnose", 0.99)
    assert r["severity_status"] == "unavailable" and r["affected_area_percent"] is None


def test_analysis_failure_never_raises(monkeypatch):
    def boom(*_a, **_k):
        raise RuntimeError("x")
    monkeypatch.setattr(cs, "measure_affected_area", boom)
    r = cs.assess_cucumber_severity(synthetic_leaf(0.3)[0], "Cucumber___Anthracnose", 0.99)
    assert r["severity_status"] == "unavailable"


# ---------------- API contract ----------------
def _png(img):
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


@pytest.fixture()
def forced_label(monkeypatch):
    """Make the tiny test model answer a chosen label with high confidence."""
    real = cucumber_model_service.predict_bytes

    def force(label, confidence=0.96):
        def fake(data):
            out = real(data)
            out.update(disease=label, display_name=label, confidence=confidence)
            return out
        monkeypatch.setattr(cucumber_model_service, "predict_bytes", fake)
    return force


def test_predict_returns_measured_percentage(client, forced_label):
    forced_label("Cucumber___Downy_mildew")
    img, truth = synthetic_leaf(0.45, "yellow")
    r = client.post("/predict/cucumber", files={"image": ("leaf.png", _png(img), "image/png")})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["severity_status"] == "assessed"
    assert body["severity"] == "Severe"
    assert abs(body["affected_area_percent"] - truth) < 3
    assert body["confidence"] == 0.96  # untouched by severity
    assert body["severity_note"]

    item = client.get("/cucumber/predictions").json()["items"][0]
    assert item["severity"] == "Severe" and item["severityStatus"] == "assessed"
    assert item["affectedAreaPercent"] == body["affected_area_percent"]

    rows = list(csv.DictReader(io.StringIO(client.get("/cucumber/predictions/export").text)))
    assert float(rows[0]["affected_area_pct"]) == body["affected_area_percent"]


def test_predict_unassessed_severity_is_unknown_not_default(client, forced_label):
    forced_label("Cucumber___Cucumber_mosaic_virus")  # reference default is "Severe"
    img, _ = synthetic_leaf(0.3)
    body = client.post("/predict/cucumber", files={"image": ("leaf.png", _png(img), "image/png")}).json()
    assert body["severity"] == "Unknown"
    assert body["severity_status"] == "unavailable"
    assert body["affected_area_percent"] is None


# ---------------- photo-only severity (no model needed) ----------------
def test_leaf_area_endpoint_measures_photo(client):
    img, truth = synthetic_leaf(0.2, "lesion")
    r = client.post("/cucumber/severity", files={"image": ("leaf.png", _png(img), "image/png")})
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["severity_status"] == "assessed" and body["method"] == "leaf_area"
    assert body["severity"] == "Moderate"
    assert abs(body["affected_area_percent"] - truth) < 3
    assert "not disease-specific" in body["severity_note"]


def test_leaf_area_endpoint_works_without_cucumber_model(client_no_cucumber_model):
    img, _ = synthetic_leaf(0.45, "powder")
    assert client_no_cucumber_model.post(
        "/predict/cucumber", files={"image": ("leaf.png", _png(img), "image/png")}).status_code == 503
    r = client_no_cucumber_model.post("/cucumber/severity", files={"image": ("leaf.png", _png(img), "image/png")})
    assert r.status_code == 200 and r.json()["severity"] == "Severe"


def test_leaf_area_endpoint_no_leaf_is_unknown(client):
    r = client.post("/cucumber/severity", files={"image": ("x.png", _png(Image.new("RGB", (256, 256), BG)), "image/png")})
    body = r.json()
    assert body["severity"] == "Unknown" and body["severity_status"] == "unavailable"
    assert body["affected_area_percent"] is None


@pytest.mark.parametrize("files,code", [
    ({"image": ("x.png", b"not an image", "image/png")}, 400),
    ({"image": ("x.gif", b"GIF89a", "image/gif")}, 415),
    ({}, 400),
])
def test_leaf_area_endpoint_rejects_bad_input(client, files, code):
    assert client.post("/cucumber/severity", files=files or None).status_code == code
