"""Fill ONE test device's cucumber history with demo scans, for testing the
Home / History / Insights screens before the cucumber model exists.

Demo scans are marked everywhere: source "mock", model "mock", a note saying
they are seeded, and a `seeded: true` field so --clear removes only them.
Real users never see these: they belong to the device id you pass.

Run from the backend folder (needs MONGODB_URI in .env):
    python scripts/seed_cucumber_demo.py --device-id my-test-phone-01
    python scripts/seed_cucumber_demo.py --device-id my-test-phone-01 --count 60 --days 45
    python scripts/seed_cucumber_demo.py --device-id my-test-phone-01 --clear
"""
import argparse
import random
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app import database  # noqa: E402
from app.core.owner import DEVICE_ID_PATTERN  # noqa: E402
from app.data.cucumber_diseases import CUCUMBER_DISEASES, HEALTHY_KEY  # noqa: E402
from app.services.cucumber_service import COLLECTION  # noqa: E402

SEED_NOTE = "Demo seed data (scripts/seed_cucumber_demo.py) - not a real scan."


def make_doc(device_id: str, now: datetime, days: int, rng: random.Random) -> dict:
    # Roughly two thirds healthy, the rest spread across every known disease.
    diseases = [k for k in CUCUMBER_DISEASES if k != HEALTHY_KEY]
    key = HEALTHY_KEY if rng.random() < 0.65 else rng.choice(diseases)
    info = CUCUMBER_DISEASES[key]
    confidence = round(rng.uniform(0.55, 0.99), 4)
    label = f"Cucumber___{key}"
    return {
        "user_id": None,
        "device_id": device_id,
        "disease_key": key,
        "label": label,
        "display_name": info["display_name"],
        "scientific_name": info["scientific_name"],
        "confidence": confidence,
        "severity": info["severity_default"],
        "model": "mock",
        "is_healthy": key == HEALTHY_KEY,
        "is_mock": True,
        "seeded": True,
        "top_predictions": [
            {"label": label, "display_name": info["display_name"], "confidence": confidence}
        ],
        "notes": SEED_NOTE,
        "image_name": None,
        "image_width": None,
        "image_height": None,
        "inference_ms": 0.0,
        "created_at": now - timedelta(seconds=rng.uniform(0, days * 86400)),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--device-id", required=True, help="The X-Device-Id your test phone sends")
    parser.add_argument("--count", type=int, default=40)
    parser.add_argument("--days", type=int, default=30, help="Spread scans over the last N days")
    parser.add_argument("--clear", action="store_true", help="Remove this device's seeded scans")
    parser.add_argument("--seed", type=int, default=None, help="Random seed for repeatable data")
    args = parser.parse_args()

    if not DEVICE_ID_PATTERN.match(args.device_id):
        print("--device-id must be 8-64 characters: letters, digits, '-' or '_'.")
        return 2
    database.connect()
    db = database.get_db()
    if db is None:
        print(f"MongoDB is not connected: {database.status()['reason']}")
        return 1

    col = db[COLLECTION]
    if args.clear:
        n = col.delete_many({"device_id": args.device_id, "seeded": True}).deleted_count
        print(f"Removed {n} seeded scans for device '{args.device_id}'.")
        return 0

    rng = random.Random(args.seed)
    now = datetime.now(timezone.utc)
    docs = [make_doc(args.device_id, now, args.days, rng) for _ in range(args.count)]
    col.insert_many(docs)
    healthy = sum(d["is_healthy"] for d in docs)
    print(
        f"Inserted {len(docs)} demo scans for device '{args.device_id}' "
        f"({healthy} healthy, {len(docs) - healthy} diseased) over the last {args.days} days."
    )
    database.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
