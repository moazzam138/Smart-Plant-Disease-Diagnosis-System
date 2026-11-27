"""Image-based severity estimate for CUCUMBER leaf diseases.

Same idea as the tomato estimate (services/tomato_severity.py, whose image
helpers are reused unchanged): severity comes from the share of visible leaf
area showing symptoms, never from the classifier's confidence.

    affected % = symptomatic leaf pixels / leaf pixels
    graded with SEVERITY_MILD_MAX_PERCENT / SEVERITY_MODERATE_MAX_PERCENT

Cucumber-specific symptom colours:
- Powdery mildew: white / pale grey powdery patches (low saturation, bright).
- Downy mildew:   yellow angular patches turning brown.
- Anthracnose, angular leaf spot: tan / brown / dark lesions.

Not graded (reported as unavailable with the reason):
- Cucumber mosaic virus: mottling and distortion, not measurable lesion area.
- Classes the app has no leaf-symptom model for (e.g. fruit rots, wilts).

Limitations: a colour heuristic on one photo of one leaf, not a validated
scale. Bright glare can look like powdery mildew, and mildew at the leaf edge
cannot be told apart from a white/very light backdrop; backgrounds, shadows and
lighting can bias the estimate. Thresholds are configurable starting points.
"""
from __future__ import annotations

from typing import Optional

import numpy as np
from PIL import Image

from app.config import settings
from app.data.cucumber_diseases import HEALTHY_KEY, canonical_key
from app.services.tomato_severity import (
    ANALYSIS_MAX_SIDE,
    GROW_STEPS,
    MIN_EDGE_LESION_VALUE,
    MIN_GREEN_FRACTION,
    _backdrop_like,
    _fill_holes,
    _grow_within,
    _hsv,
    _open,
    grade,
)

# White powdery growth must be this much brighter (0..255) than the photo border.
POWDER_MIN_CONTRAST = 30

LESION_BASED = {"downy_mildew", "anthracnose", "angular_leaf_spot"}
POWDERY = "powdery_mildew"
UNSUPPORTED_REASON = {
    "cucumber_mosaic_virus": (
        "Severity grading is not supported for Cucumber Mosaic Virus: its mottling and "
        "leaf distortion cannot be measured reliably as affected leaf area."
    ),
}

METHOD_NOTE = (
    "Estimated from the share of visible leaf area showing discolouration, lesions or "
    "mildew growth in this photo. This is an image-based estimate, not a laboratory "
    "assessment."
)


def _result(status: str, note: str, severity: Optional[str] = None,
            percent: Optional[float] = None) -> dict:
    return {
        "severity": severity,
        "severity_status": status,
        "affected_area_percent": percent,
        "severity_note": note,
    }


def measure_affected_area(img: Image.Image, powdery: bool = False) -> dict:
    """Leaf / symptom segmentation for a cucumber leaf. `powdery` also counts
    white powdery growth as symptomatic (and lets it extend the leaf outline)."""
    small = img.convert("RGB")
    small.thumbnail((ANALYSIS_MAX_SIDE, ANALYSIS_MAX_SIDE), Image.BILINEAR)
    hue, sat, val = _hsv(small)
    rgb = np.asarray(small, dtype=np.float32)
    total = hue.size

    glare = (val > 245) & (sat < 15)
    healthy = (hue >= 60) & (hue <= 170) & (sat >= 45) & (val >= 40) & ~glare
    chlorotic = (hue >= 35) & (hue < 60) & (sat >= 60) & (val >= 70)
    necrotic = (hue < 35) & (sat >= 40) & (val >= MIN_EDGE_LESION_VALUE)
    symptom_colour = chlorotic | necrotic
    backdrop = _backdrop_like(rgb, sat)
    if backdrop is not None:
        symptom_colour &= ~backdrop
    if powdery:
        # White mildew is colourless like a grey backdrop, so colour balance cannot
        # separate them; brightness can. It must be clearly brighter than the border.
        ring = np.zeros(val.shape, dtype=bool)
        ring[:4, :] = ring[-4:, :] = True
        ring[:, :4] = ring[:, -4:] = True
        min_white = max(150.0, float(np.median(val[ring])) + POWDER_MIN_CONTRAST)
        symptom_colour |= (sat < 50) & (val >= min_white)
    symptom_colour &= ~glare

    stats = {"glare_fraction": float(glare.mean()), "mean_value": float(val.mean())}
    green_core = _open(healthy, 1)
    if green_core.sum() < MIN_GREEN_FRACTION * total:
        return {**stats, "leaf_fraction": float(healthy.mean()), "affected_percent": None}

    leaf = green_core | _grow_within(green_core, green_core | symptom_colour, steps=GROW_STEPS)
    leaf = _fill_holes(_open(leaf, 1) | green_core) & ~glare
    leaf_px = int(leaf.sum())
    affected_px = int((leaf & ~healthy).sum())
    return {
        **stats,
        "leaf_fraction": leaf_px / total,
        "affected_percent": 100.0 * affected_px / leaf_px if leaf_px else None,
    }


def assess_cucumber_severity(img: Image.Image, disease_label: str, confidence: float) -> dict:
    """Full severity result for one classified cucumber image. Never raises."""
    key = canonical_key(disease_label)
    if confidence < settings.SEVERITY_MIN_CONFIDENCE:
        return _result(
            "unavailable",
            "The diagnosis is not confident enough to grade severity. Retake the photo "
            "with a single, well-lit, in-focus leaf.",
        )
    if key == HEALTHY_KEY:
        return _result("not_applicable", "No disease detected, so there is no severity to grade.")
    if key in UNSUPPORTED_REASON:
        return _result("unavailable", UNSUPPORTED_REASON[key])
    if key not in LESION_BASED and key != POWDERY:
        return _result(
            "unavailable",
            "Severity grading is not supported for this condition: it is not assessed "
            "from leaf symptoms in this app.",
        )

    try:
        m = measure_affected_area(img, powdery=key == POWDERY)
    except Exception:  # analysis must never break the prediction itself
        return _result("unavailable", "Leaf image analysis failed, so severity could not be assessed.")

    if m["mean_value"] < 35:
        return _result("unavailable", "The photo is too dark to assess severity. Retake it in better light.")
    if m["glare_fraction"] > 0.30:
        return _result("unavailable", "The photo has too much glare to assess severity. Avoid direct reflections.")
    if m["affected_percent"] is None or m["leaf_fraction"] < settings.SEVERITY_MIN_LEAF_FRACTION:
        return _result(
            "unavailable",
            "Could not find enough healthy leaf tissue in the photo to measure the affected "
            "area. Fill the frame with one leaf and retake the photo.",
        )

    percent = round(m["affected_percent"], 1)
    return _result("assessed", METHOD_NOTE, severity=grade(percent), percent=percent)


LEAF_AREA_NOTE = (
    "Measured from your photo as the share of visible leaf area showing lesions, "
    "yellowing or mildew growth. It is not disease-specific: the cucumber diagnosis "
    "model is not available, so the disease name shown is not an AI diagnosis."
)


def assess_cucumber_leaf_area(img: Image.Image) -> dict:
    """Disease-agnostic severity from the photo alone (no classifier needed).

    Used when the cucumber model is not installed: counts brown lesions, yellowing
    and white powdery growth. The same image-quality checks apply. Never raises."""
    try:
        m = measure_affected_area(img, powdery=True)
    except Exception:
        return _result("unavailable", "Leaf image analysis failed, so severity could not be assessed.")
    if m["mean_value"] < 35:
        return _result("unavailable", "The photo is too dark to assess severity. Retake it in better light.")
    if m["glare_fraction"] > 0.30:
        return _result("unavailable", "The photo has too much glare to assess severity. Avoid direct reflections.")
    if m["affected_percent"] is None or m["leaf_fraction"] < settings.SEVERITY_MIN_LEAF_FRACTION:
        return _result(
            "unavailable",
            "Could not find enough healthy leaf tissue in the photo to measure the affected "
            "area. Fill the frame with one leaf and retake the photo.",
        )
    percent = round(m["affected_percent"], 1)
    return _result("assessed", LEAF_AREA_NOTE, severity=grade(percent), percent=percent)
