"""Rule-based disease-risk estimate for the "Mildew Risk Forecast" card.

This is NOT a weather forecast: the app (or the farmer) supplies current or
forecast temperature and humidity, and the rules below say how favourable those
conditions are. The ranges come from the `causes` in the cucumber disease
reference data (converted from °F):

  Downy mildew : 15.5–24 °C with relative humidity > 85 % and wet leaves
  Powdery mildew: 21–27 °C; does not need leaf wetness, humid air helps
  Anthracnose  : 24–29 °C with wet weather (splash / long leaf wetness)
"""
from typing import Optional

BASIS = (
    "Rule-based estimate from the temperature/humidity ranges in the disease reference "
    "data. It is not a weather forecast; confirm with local agricultural advice."
)
_ORDER = {"Low": 0, "Moderate": 1, "High": 2}


def _between(value: float, low: float, high: float) -> bool:
    return low <= value <= high


def _downy(t: float, rh: float, wet: Optional[float]) -> tuple[str, str]:
    wet_ok = wet is None or wet >= 4
    if _between(t, 15.5, 24) and rh > 85 and wet_ok:
        return "High", "Cool-to-mild temperature with very humid air favours downy mildew spores."
    if _between(t, 12, 27) and rh >= 75:
        return "Moderate", "Humid conditions are close to the downy mildew range."
    return "Low", "Conditions are outside the cool, very humid downy mildew range."


def _powdery(t: float, rh: float) -> tuple[str, str]:
    if _between(t, 21, 27) and rh >= 50:
        return "High", "Warm temperature in the 21–27 °C powdery mildew range."
    if _between(t, 16, 32):
        return "Moderate", "Temperature is near the powdery mildew range."
    return "Low", "Temperature is outside the powdery mildew range."


def _anthracnose(t: float, rh: float, wet: Optional[float]) -> tuple[str, str]:
    wet_weather = rh >= 90 or (wet is not None and wet >= 6)
    if _between(t, 24, 29) and wet_weather:
        return "High", "Warm, wet weather (24–29 °C) spreads anthracnose spores by splash."
    if _between(t, 20, 32) and rh >= 80:
        return "Moderate", "Warm and humid; risk rises if leaves stay wet."
    return "Low", "Not warm and wet enough for anthracnose to spread readily."


def estimate(
    temperature_c: float,
    humidity_pct: float,
    leaf_wet_hours: Optional[float] = None,
    humidity_threshold_pct: Optional[int] = None,
) -> dict:
    rules = [
        ("downy_mildew", "Downy Mildew", _downy(temperature_c, humidity_pct, leaf_wet_hours)),
        ("powdery_mildew", "Powdery Mildew", _powdery(temperature_c, humidity_pct)),
        ("anthracnose", "Anthracnose", _anthracnose(temperature_c, humidity_pct, leaf_wet_hours)),
    ]
    risks = [{"key": k, "name": n, "level": lvl, "reason": why} for k, n, (lvl, why) in rules]
    return {
        "temperature_c": temperature_c,
        "humidity_pct": humidity_pct,
        "leaf_wet_hours": leaf_wet_hours,
        "overall": max((r["level"] for r in risks), key=_ORDER.__getitem__),
        "risks": risks,
        "humidity_alert": humidity_threshold_pct is not None and humidity_pct > humidity_threshold_pct,
        "basis": BASIS,
    }
