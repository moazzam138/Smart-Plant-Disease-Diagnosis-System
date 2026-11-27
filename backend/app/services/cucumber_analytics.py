"""Dashboard numbers for the cucumber Home and Insights screens, computed from
the owner's saved scans (never padded or invented).

Rules (also documented in the README):
  * health status : No data (0 scans) | Optimal (>=80% healthy, no severe scan
                    this week) | Attention (>=50% healthy) | Critical
  * pressure      : share of diseased scans in the period -
                    None (0) | Low (<20%) | Moderate (<50%) | High
  * recommendation: advice for the most frequent disease in the period, taken
                    from the disease reference data
"""
from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Optional

from pymongo.database import Database

from app.data.cucumber_diseases import CUCUMBER_DISEASES, HEALTHY_KEY
from app.services.cucumber_service import COLLECTION, utc

WEEK = timedelta(days=7)
TOP_DISEASE_WINDOW = timedelta(days=30)
_FIELDS = {"disease_key": 1, "display_name": 1, "is_healthy": 1, "severity": 1, "created_at": 1}


def _since(query: dict, start: datetime) -> dict:
    return {**query, "created_at": {"$gte": start}}


def _pct(part: int, whole: int) -> int:
    return round(part / whole * 100) if whole else 0


def _health_status(total: int, healthy_pct: int, active_alerts: int) -> str:
    if total == 0:
        return "No data"
    if healthy_pct >= 80 and active_alerts == 0:
        return "Optimal"
    if healthy_pct >= 50:
        return "Attention"
    return "Critical"


def _top(docs: list[dict], **match) -> Optional[dict]:
    """Most frequent non-healthy finding among docs matching `match`."""
    counts = Counter(
        (d["disease_key"], d["display_name"])
        for d in docs
        if not d["is_healthy"] and all(d.get(k) == v for k, v in match.items())
    )
    if not counts:
        return None
    (key, name), count = counts.most_common(1)[0]
    return {"key": key, "name": name, "count": count}


def overview_stats(db: Database, query: dict, now: Optional[datetime] = None) -> dict:
    """The app's CucumberOverviewStats plus the values behind the Home badges."""
    now = now or datetime.now(timezone.utc)
    col = db[COLLECTION]
    total = col.count_documents(query)
    diseased = col.count_documents({**query, "is_healthy": False})
    healthy = total - diseased
    healthy_pct = _pct(healthy, total) if total else 100
    week = _since(query, now - WEEK)
    active_alerts = col.count_documents({**week, "severity": "Severe"})
    recent = list(col.find(_since(query, now - TOP_DISEASE_WINDOW), _FIELDS))
    return {
        "total_scans": total,
        "diseases_detected": diseased,
        "healthy_plants_count": healthy,
        "healthy_percentage": healthy_pct,
        "active_alerts": active_alerts,
        "new_this_week": col.count_documents(week),
        "top_disease": _top(recent),
        "health_status": _health_status(total, healthy_pct, active_alerts),
    }


def _weekly(docs: list[dict], now: datetime, tz: timezone) -> list[dict]:
    today = now.astimezone(tz).date()
    days = [today - timedelta(days=i) for i in range(6, -1, -1)]
    scans, healthy = Counter(), Counter()
    for d in docs:
        local = utc(d["created_at"]).astimezone(tz).date()
        scans[local] += 1
        healthy[local] += bool(d["is_healthy"])
    return [
        {"date": day.isoformat(), "day": day.strftime("%a"), "scans": scans[day], "healthy": healthy[day]}
        for day in days
    ]


def _distribution(docs: list[dict]) -> list[dict]:
    counts = Counter((d["disease_key"], d["display_name"]) for d in docs)
    total = len(docs)
    return [
        {"key": key, "name": name, "count": n, "pct": _pct(n, total), "is_healthy": key == HEALTHY_KEY}
        for (key, name), n in counts.most_common()
    ]


def _pressure(docs: list[dict]) -> str:
    diseased = sum(not d["is_healthy"] for d in docs)
    if diseased == 0:
        return "None"
    share = diseased / len(docs)
    return "Low" if share < 0.2 else "Moderate" if share < 0.5 else "High"


def _healthy_pct(docs: list[dict]) -> Optional[int]:
    return _pct(sum(bool(d["is_healthy"]) for d in docs), len(docs)) if docs else None


def _recommendation(period_docs: list[dict]) -> dict:
    if not period_docs:
        return {
            "title": "Start scanning",
            "text": "Scan a few cucumber leaves to get advice based on what is found on your farm.",
        }
    top = _top(period_docs)
    if top is None:
        tips = CUCUMBER_DISEASES[HEALTHY_KEY]["prevention"]
        return {"title": "Vines look healthy", "text": " ".join(tips[:2]), "disease_key": HEALTHY_KEY}
    info = CUCUMBER_DISEASES.get(top["key"])
    if info is None:  # a class the reference data does not cover yet
        return {
            "title": f"{top['name']} found {top['count']}x",
            "text": "Ask a local agricultural adviser how to manage this disease.",
            "disease_key": top["key"],
        }
    return {
        "title": f"{top['name']} found {top['count']}x",
        "text": f"{info['management'][0]} {info['prevention'][0]}",
        "disease_key": top["key"],
    }


def insights(
    db: Database,
    query: dict,
    days: int = 30,
    tz_offset_minutes: int = 0,
    now: Optional[datetime] = None,
) -> dict:
    """Everything the Insights screen shows, for the last `days` days."""
    now = now or datetime.now(timezone.utc)
    tz = timezone(timedelta(minutes=tz_offset_minutes))
    period = timedelta(days=days)
    lookback = max(2 * period, 2 * WEEK + timedelta(days=1))
    docs = list(db[COLLECTION].find(_since(query, now - lookback), _FIELDS))
    for d in docs:
        d["created_at"] = utc(d["created_at"])

    def between(start: datetime, end: datetime) -> list[dict]:
        return [d for d in docs if start <= d["created_at"] < end]

    end = now + timedelta(seconds=1)
    current, previous = between(now - period, end), between(now - 2 * period, now - period)
    this_week, last_week = between(now - WEEK, end), between(now - 2 * WEEK, now - WEEK)

    this_pct, last_pct = _healthy_pct(this_week), _healthy_pct(last_week)
    severe = _top(current, severity="Severe")
    return {
        "period_days": days,
        "stats": overview_stats(db, query, now),
        "trends": {
            "scans_change_pct": (
                round((len(current) - len(previous)) / len(previous) * 100) if previous else None
            ),
            "healthy_change_points": (
                this_pct - last_pct if this_pct is not None and last_pct is not None else None
            ),
            "pressure": _pressure(current),
            "top_severe_disease": severe["name"] if severe else None,
        },
        "weekly": _weekly(docs, now, tz),
        "distribution": _distribution(current),
        "recommendation": _recommendation(current),
    }
