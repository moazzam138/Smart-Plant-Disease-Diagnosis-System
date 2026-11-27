"""Image-based severity estimate for TOMATO leaf diseases.

Severity is NOT derived from the classifier's confidence. It is an estimate of
how much of the visible leaf surface shows disease symptoms:

1. Find the leaf: healthy-green tissue, plus symptom-coloured tissue (yellow,
   brown, dark) that is connected to it, plus any enclosed "holes" (dark or
   grey lesions surrounded by leaf).
2. Within the leaf, count pixels that are no longer healthy green
   (chlorotic yellow or necrotic brown/dark). Specular glare is ignored.
3. affected % = symptomatic pixels / leaf pixels, graded with configurable
   thresholds (default: <10 % Mild, 10-30 % Moderate, >30 % Severe).

Limitations (also returned to the client as `severity_note`):
- Colour segmentation is a heuristic, not a validated phytopathology scale.
  Thresholds are starting points, not universal standards.
- It only sees one side of one leaf in one photo; whole-plant severity can differ.
- Brown soil, dead leaves or strongly coloured backgrounds touching the leaf,
  heavy shadows, or poor lighting can bias the estimate.
- Viral diseases (Yellow Leaf Curl, Mosaic) show curling, distortion and
  mottling rather than measurable lesion area, so they are not graded.

Only NumPy and Pillow are used (no OpenCV/SciPy dependency).
"""
from __future__ import annotations

from typing import Optional

import numpy as np
from PIL import Image

from app.config import settings
from app.data.diseases import canonical_key

ANALYSIS_MAX_SIDE = 256
# Symptom tissue is included when connected to green tissue (any distance up to
# the image size): large necrotic margins must not be cut off.
GROW_STEPS = 2 * ANALYSIS_MAX_SIDE
# Below this share of healthy-green pixels the leaf outline is not trusted.
MIN_GREEN_FRACTION = 0.02
# Minimum brightness (0..255) for symptom tissue that extends the leaf outline.
MIN_EDGE_LESION_VALUE = 65
# Backdrop detection (see _backdrop_like): border must be this unsaturated (0..255),
# and pixels within this chromaticity distance of it count as backdrop/shadow.
BACKDROP_MAX_SATURATION = 60
BACKDROP_CHROMA_TOLERANCE = 0.03

# Diseases whose symptoms are visible as discoloured / necrotic leaf area.
AREA_BASED = {
    "bacterial_spot",
    "early_blight",
    "late_blight",
    "leaf_mold",
    "septoria_leaf_spot",
    "target_spot",
    "spider_mites",
}
# Symptoms are mainly shape / mottling; area of colour change is not a fair measure.
UNSUPPORTED_REASON = {
    "yellow_leaf_curl_virus": (
        "Severity grading is not supported for Yellow Leaf Curl Virus: its main "
        "symptoms (leaf curling, stunting) cannot be measured as affected leaf area."
    ),
    "mosaic_virus": (
        "Severity grading is not supported for Mosaic Virus: its light/dark green "
        "mottling cannot be measured reliably as affected leaf area."
    ),
}

METHOD_NOTE = (
    "Estimated from the share of visible leaf area showing discolouration or "
    "lesions in this photo. This is an image-based estimate, not a laboratory "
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


def _shift(mask: np.ndarray, dy: int, dx: int) -> np.ndarray:
    out = np.zeros_like(mask)
    h, w = mask.shape
    ys, yd = (slice(0, h - dy), slice(dy, h)) if dy >= 0 else (slice(-dy, h), slice(0, h + dy))
    xs, xd = (slice(0, w - dx), slice(dx, w)) if dx >= 0 else (slice(-dx, w), slice(0, w + dx))
    out[yd, xd] = mask[ys, xs]
    return out


def _dilate(mask: np.ndarray) -> np.ndarray:
    return mask | _shift(mask, 1, 0) | _shift(mask, -1, 0) | _shift(mask, 0, 1) | _shift(mask, 0, -1)


def _erode(mask: np.ndarray) -> np.ndarray:
    return ~_dilate(~mask)


def _open(mask: np.ndarray, n: int = 1) -> np.ndarray:
    for _ in range(n):
        mask = _erode(mask)
    for _ in range(n):
        mask = _dilate(mask)
    return mask


def _grow_within(seed: np.ndarray, allowed: np.ndarray, steps: int) -> np.ndarray:
    """Geodesic dilation of `seed` inside `allowed`, at most `steps` pixels."""
    region = seed & allowed
    for _ in range(steps):
        nxt = _dilate(region) & allowed
        if np.array_equal(nxt, region):
            break
        region = nxt
    return region


def _fill_holes(mask: np.ndarray) -> np.ndarray:
    """Fill regions of ~mask not connected to the image border."""
    outside = ~mask
    border = np.zeros_like(mask)
    border[0, :] = border[-1, :] = True
    border[:, 0] = border[:, -1] = True
    reach = _grow_within(border, outside, steps=4 * max(mask.shape))
    return mask | (outside & ~reach)


def _hsv(img: Image.Image) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    hsv = np.asarray(img.convert("HSV"), dtype=np.float32)
    return hsv[..., 0] * (360.0 / 255.0), hsv[..., 1], hsv[..., 2]


def _backdrop_like(rgb: np.ndarray, sat: np.ndarray) -> Optional[np.ndarray]:
    """Pixels whose colour balance matches the photo's backdrop (incl. its shadows).

    The backdrop colour is estimated from a thin border ring. Shadows change
    brightness but barely change chromaticity (r, g, b / sum), so matching on
    chromaticity removes both backdrop and shadows. Skipped (returns None) when
    the border is not a low-saturation backdrop, e.g. the leaf fills the frame.
    """
    ring = np.zeros(sat.shape, dtype=bool)
    ring[:4, :] = ring[-4:, :] = True
    ring[:, :4] = ring[:, -4:] = True
    if np.median(sat[ring]) > BACKDROP_MAX_SATURATION:
        return None
    chroma = rgb / (rgb.sum(axis=-1, keepdims=True) + 1e-6)
    bg = np.median(chroma[ring], axis=0)
    # Chromaticity is noisy in dark pixels (shadows), so allow more tolerance there.
    brightness = rgb.max(axis=-1)
    tol = BACKDROP_CHROMA_TOLERANCE + 0.05 * np.clip((110.0 - brightness) / 110.0, 0.0, 1.0)
    return np.abs(chroma - bg).max(axis=-1) < tol


def _segment(small: Image.Image) -> dict:
    """Masks for a downscaled RGB image: leaf, healthy, plus image statistics."""
    hue, sat, val = _hsv(small)
    rgb = np.asarray(small, dtype=np.float32)

    glare = (val > 235) & (sat < 30)
    healthy = (hue >= 60) & (hue <= 170) & (sat >= 45) & (val >= 40) & ~glare
    chlorotic = (hue >= 35) & (hue < 60) & (sat >= 60) & (val >= 70)
    # Lesions are warm-coloured (brown / tan / dark brown). Cool or magenta hues are
    # excluded on purpose: grey-blue backgrounds and shadows fall there.
    # Only reasonably bright tissue may extend the leaf outline: very dark
    # brown pixels look the same as warm shadows. Dark lesions still count
    # when they are enclosed by leaf (hole filling below).
    necrotic = (hue < 35) & (sat >= 40) & (val >= MIN_EDGE_LESION_VALUE)
    symptom_colour = (chlorotic | necrotic) & ~glare
    backdrop = _backdrop_like(rgb, sat)
    if backdrop is not None:
        symptom_colour &= ~backdrop

    stats = {"glare": glare, "healthy": healthy, "hue": hue, "sat": sat, "val": val}
    green_core = _open(healthy, 1)
    if green_core.sum() < MIN_GREEN_FRACTION * hue.size:
        return {**stats, "leaf": None}

    # Symptom tissue connected to green tissue (margins), then enclosed lesions.
    leaf = green_core | _grow_within(green_core, green_core | symptom_colour, steps=GROW_STEPS)
    leaf = _fill_holes(_open(leaf, 1) | green_core)
    leaf &= ~glare
    return {**stats, "leaf": leaf}


def measure_affected_area(img: Image.Image) -> dict:
    """Segment leaf and symptom pixels. Returns raw measurements (no grading)."""
    small = img.convert("RGB")
    small.thumbnail((ANALYSIS_MAX_SIDE, ANALYSIS_MAX_SIDE), Image.BILINEAR)
    seg = _segment(small)
    hue, sat, val, glare, healthy, leaf = (
        seg["hue"], seg["sat"], seg["val"], seg["glare"], seg["healthy"], seg["leaf"])
    total = hue.size

    if leaf is None:
        # Almost no green tissue: the leaf outline cannot be separated from the
        # background reliably by colour, so no percentage is produced.
        warm_tissue = ((hue < 60) & (sat >= 70)).mean()
        return {"leaf_fraction": float(healthy.mean()), "affected_percent": None,
                "no_green": True, "warm_tissue_fraction": float(warm_tissue),
                "glare_fraction": float(glare.mean()), "mean_value": float(val.mean())}

    leaf_px = int(leaf.sum())
    affected_px = int((leaf & ~healthy).sum())
    return {
        "leaf_fraction": leaf_px / total,
        "no_green": False,
        "affected_percent": 100.0 * affected_px / leaf_px if leaf_px else None,
        "glare_fraction": float(glare.mean()),
        "mean_value": float(val.mean()),
    }


def grade(percent: float) -> str:
    if percent < settings.SEVERITY_MILD_MAX_PERCENT:
        return "Mild"
    if percent <= settings.SEVERITY_MODERATE_MAX_PERCENT:
        return "Moderate"
    return "Severe"


def assess_tomato_severity(img: Image.Image, disease_label: str, confidence: float) -> dict:
    """Full severity result for one classified tomato image. Never raises."""
    key = canonical_key(disease_label)
    if confidence < settings.SEVERITY_MIN_CONFIDENCE:
        return _result(
            "unavailable",
            "The diagnosis is not confident enough to grade severity. Retake the photo "
            "with a single, well-lit, in-focus leaf.",
        )
    if key == "healthy":
        return _result("not_applicable", "No disease detected, so there is no severity to grade.")
    if key in UNSUPPORTED_REASON:
        return _result("unavailable", UNSUPPORTED_REASON[key])
    if key not in AREA_BASED:
        return _result("unavailable", "Severity grading is not supported for this disease class.")

    try:
        m = measure_affected_area(img)
    except Exception:  # analysis must never break the prediction itself
        return _result("unavailable", "Leaf image analysis failed, so severity could not be assessed.")

    if m["mean_value"] < 35:
        return _result("unavailable", "The photo is too dark to assess severity. Retake it in better light.")
    if m["glare_fraction"] > 0.30:
        return _result("unavailable", "The photo has too much glare to assess severity. Avoid direct reflections.")
    if m.get("no_green") and m["warm_tissue_fraction"] >= 0.15:
        return _result(
            "unavailable",
            "Very little healthy green tissue was found, so the affected area could not be "
            "measured reliably. If the whole leaf is discoloured, the damage is likely "
            "extensive - inspect the plant and nearby leaves.",
        )
    if m["affected_percent"] is None or m["leaf_fraction"] < settings.SEVERITY_MIN_LEAF_FRACTION:
        return _result(
            "unavailable",
            "Could not find enough leaf area in the photo to assess severity. "
            "Fill the frame with the leaf and retake the photo.",
        )

    percent = round(m["affected_percent"], 1)
    return _result("assessed", METHOD_NOTE, severity=grade(percent), percent=percent)
