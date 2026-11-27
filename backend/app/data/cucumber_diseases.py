"""Cucumber disease labels and reference information.

The keys and text mirror the mobile app's `src/cucumber/data/cucumberDiseases.ts`
so that the `disease` key returned by `POST /predict/cucumber` always matches an
entry the app already knows. If you add a class here, add it in the app too.

The cucumber model's raw class names (from its class_names.json) can follow any
dataset's naming ("Cucumber___Powdery_mildew", "Downy Mildew", "Fresh Leaf"...).
`canonical_key` maps them onto the keys below; labels it cannot map are still
returned, with a generated key and severity "Unknown".
"""
import re
from typing import Optional

SEVERITIES = ("Mild", "Moderate", "Severe", "Unknown")
HEALTHY_KEY = "healthy"

CUCUMBER_DISEASES: dict[str, dict] = {
    "powdery_mildew": {
        "display_name": "Powdery Mildew",
        "scientific_name": "Podosphaera xanthii",
        "type": "Fungal (Ascomycete)",
        "severity_default": "Moderate",
        "description": (
            "A widespread fungal disease that manifests as talcum-powder-like white spots "
            "on the upper leaf surface, stems, and petioles of cucumber vines."
        ),
        "symptoms": [
            "White or dusty-grey powdery circular spots on upper leaf surfaces.",
            "Leaves turn chlorotic (yellow) and curl inwards as lesions expand.",
            "Premature leaf senescence leading to fruit sunscald.",
            "Stunted vine vigor and lower overall cucumber yield.",
        ],
        "causes": [
            "Warm dry days combined with cool humid nights (70–80°F).",
            "Dense canopy with poor airflow allowing spore accumulation.",
            "Excessive nitrogen fertilization producing lush susceptible tissue.",
        ],
        "management": [
            "Prune and remove heavily infected lower canopy leaves.",
            "Apply potassium bicarbonate or sulfur-based bio-fungicides at early onset.",
            "Ensure adequate vine spacing and trellis training for vertical aeration.",
        ],
        "prevention": [
            "Select resistant cucumber cultivars (e.g., Marketmore 76, Diva).",
            "Avoid overhead sprinkler irrigation; use drip lines at the soil line.",
            "Implement strict 2–3 year crop rotation with non-cucurbit crops.",
        ],
    },
    "downy_mildew": {
        "display_name": "Downy Mildew",
        "scientific_name": "Pseudoperonospora cubensis",
        "type": "Oomycete / Water Mold",
        "severity_default": "Severe",
        "description": (
            "One of the most destructive foliar cucurbit diseases, causing angular yellow "
            "patches bordered strictly by leaf veins and purplish-grey spore fuzz underneath."
        ),
        "symptoms": [
            "Distinct angular, yellow-to-brown lesions bounded strictly by major leaf veins.",
            "Purplish-grey or dark downy mold underneath the leaf during moist mornings.",
            "Rapid browning and necrosis of the entire leaf blade ('burn' appearance).",
            "Leaf curl and complete canopy defoliation in severe outbreaks.",
        ],
        "causes": [
            "Prolonged moisture on leaves (dew, rain, overhead watering).",
            "Airborne sporangia travelling long distances on moist wind currents.",
            "Cool to moderate temperatures (60–75°F) with high relative humidity (>85%).",
        ],
        "management": [
            "Immediately rogue and dispose of severely infected vines away from the field.",
            "Apply targeted copper fungicides or preventative phosphonates if caught early.",
            "Cease all sprinkler or overhead irrigation immediately.",
        ],
        "prevention": [
            "Plant Downy Mildew tolerant hybrids.",
            "Maximize row spacing (minimum 4–5 feet between trellised rows).",
            "Apply organic bio-protectants (Bacillus subtilis) preventatively during rainy periods.",
        ],
    },
    "anthracnose": {
        "display_name": "Anthracnose",
        "scientific_name": "Colletotrichum orbiculare",
        "type": "Fungal",
        "severity_default": "Moderate",
        "description": (
            "A common cucurbit disease attacking foliage, stems, and fruit, characterized by "
            "water-soaked circular lesions that dry out and form 'shot-holes'."
        ),
        "symptoms": [
            "Water-soaked circular yellowish spots that enlarge and turn dark brown.",
            "Center of lesions dry up and drop out, creating ragged 'shot-hole' leaves.",
            "Elongated sunken dark lesions on stems and petioles.",
            "Circular sunken black lesions on developing cucumbers under wet conditions.",
        ],
        "causes": [
            "Splashing rain or irrigation water transferring fungal conidia.",
            "Overwintering in crop residue and uncertified seed stock.",
            "Warm, wet weather between 75°F and 85°F.",
        ],
        "management": [
            "Remove diseased foliage promptly during dry weather.",
            "Disinfect pruning shears and harvesting knives with 70% alcohol.",
            "Apply approved copper or chlorothalonil sprays if disease pressure is high.",
        ],
        "prevention": [
            "Use certified disease-free cucumber seeds.",
            "Clean crop debris completely at season end.",
            "Maintain a 3-year crop rotation away from melons, squash, and cucumbers.",
        ],
    },
    "angular_leaf_spot": {
        "display_name": "Angular Leaf Spot",
        "scientific_name": "Pseudomonas syringae pv. lachrymans",
        "type": "Bacterial",
        "severity_default": "Moderate",
        "description": (
            "A bacterial disease causing angular water-soaked leaf spots and milky bacterial "
            "ooze under humid conditions, progressing to leaf perforations."
        ),
        "symptoms": [
            "Small water-soaked angular spots strictly limited by leaf vein structure.",
            "White crusty bacterial exudate drying on the lower leaf surface.",
            "Dead brown tissue falling out, leaving ragged, torn foliage.",
            "Circular chalky spots on cucumber fruit leading to internal soft rot.",
        ],
        "causes": [
            "Infected seed or bacterial persistence in plant debris.",
            "Water splash, wind-driven rain, and machinery handling wet foliage.",
            "Warm humid field conditions.",
        ],
        "management": [
            "Avoid touching or working in cucumber rows while vines are wet with dew.",
            "Apply fixed copper sprays combined with mancozeb upon initial symptoms.",
            "Rogue out heavily blighted vines to prevent field-wide spread.",
        ],
        "prevention": [
            "Treat seeds with hot water or use certified pathogen-free stock.",
            "Drip irrigate at root zones only.",
            "Rotate with non-host crops (corn, legumes, brassicas) for 2 years.",
        ],
    },
    "cucumber_mosaic_virus": {
        "display_name": "Cucumber Mosaic Virus",
        "scientific_name": "Cucumber Mosaic Virus (CMV)",
        "type": "Viral (Aphid-transmitted)",
        "severity_default": "Severe",
        "description": (
            "A systemic viral pathogen causing severe leaf distortion, mosaic mottling, plant "
            "stunting, and bitter, warty, discolored fruit."
        ),
        "symptoms": [
            "Interspersed dark green and light yellow mosaic patterns on leaves.",
            "Down-curling, puckering, and 'shoestring' narrowing of younger leaves.",
            "Shortened internodes leading to dense, stunted cucumber vines.",
            "Pale, knobby, warty fruit with mottled coloring and bitter taste.",
        ],
        "causes": [
            "Non-persistent transmission by various aphid species within seconds of feeding.",
            "Perennial weed hosts surrounding the farm perimeter (clover, nightshades).",
            "Mechanical transmission during vine pruning.",
        ],
        "management": [
            "Infected plants cannot be cured; remove and destroy diseased vines immediately.",
            "Do not compost infected foliage.",
            "Wash hands and sterilize all tools before handling healthy vines.",
        ],
        "prevention": [
            "Grow CMV-resistant hybrid varieties.",
            "Use reflective silver mulch to deter aphid landings.",
            "Manage perimeter broadleaf weeds that serve as virus reservoirs.",
        ],
    },
    HEALTHY_KEY: {
        "display_name": "Healthy Cucumber Leaf",
        "scientific_name": "Cucumis sativus",
        "type": "Healthy - No Disease",
        "severity_default": "Mild",
        "description": (
            "The cucumber foliage exhibits vigorous deep-green pigmentation, uniform cellular "
            "texture, and zero signs of fungal, bacterial, or viral infection."
        ),
        "symptoms": [
            "Uniform deep green color across all leaf lobes.",
            "Intact vein network with no chlorosis or necrosis.",
            "Firm, well-hydrated leaf turgor without wilting.",
            "Absence of powdery spots, angular lesions, or downy growth.",
        ],
        "causes": [
            "Balanced soil nutrients (adequate potassium, phosphorus, nitrogen).",
            "Proper drip irrigation and optimal root zone drainage.",
            "Good vertical trellis management allowing 360-degree sunlight penetration.",
        ],
        "management": [
            "Maintain consistent soil moisture (1–1.5 inches of water per week).",
            "Scout lower leaf surfaces twice weekly for early pest/disease detection.",
            "Apply balanced organic fertilizer during flowering and fruit development.",
        ],
        "prevention": [
            "Continue preventative crop monitoring and sanitization practices.",
            "Ensure good trellis airflow and weed control.",
        ],
    },
}

# Used ONLY by the development mock (CUCUMBER_USE_MOCK_MODEL=true) when no
# class_names.json exists yet: one class per entry above, so the demo can
# return every disease the app knows. Real serving reads the model's own file.
MOCK_CLASSES = [
    "Cucumber___Anthracnose",
    "Cucumber___Angular_leaf_spot",
    "Cucumber___Cucumber_mosaic_virus",
    "Cucumber___Downy_mildew",
    "Cucumber___Powdery_mildew",
    "Cucumber___healthy",
]

# Normalised raw-label fragments -> canonical key. Order matters (most specific first).
_KEY_PATTERNS: list[tuple[str, str]] = [
    ("mosaic", "cucumber_mosaic_virus"),
    ("cmv", "cucumber_mosaic_virus"),
    ("powdery", "powdery_mildew"),
    ("downy", "downy_mildew"),
    ("anthracnose", "anthracnose"),
    ("angular", "angular_leaf_spot"),
    ("healthy", HEALTHY_KEY),
    ("freshleaf", HEALTHY_KEY),
]


def _squash(label: str) -> str:
    return re.sub(r"[^a-z]", "", label.lower())


def _strip_crop_prefix(raw_label: str) -> str:
    return re.sub(r"^cucumber_+", "", raw_label.strip(), flags=re.IGNORECASE)


def canonical_key(raw_label: str) -> Optional[str]:
    """Map a raw model label (or a key / display name) to a known disease key."""
    if raw_label in CUCUMBER_DISEASES:
        return raw_label
    squashed = _squash(_strip_crop_prefix(raw_label))
    for fragment, key in _KEY_PATTERNS:
        if fragment in squashed:
            return key
    return None


def disease_key(raw_label: str) -> str:
    """Known key, or a snake_case key generated from an unmapped label."""
    key = canonical_key(raw_label)
    if key:
        return key
    words = re.split(r"[^a-zA-Z0-9]+", _strip_crop_prefix(raw_label))
    return "_".join(w.lower() for w in words if w) or "unknown"


def display_name(raw_label: str) -> str:
    key = canonical_key(raw_label)
    if key:
        return CUCUMBER_DISEASES[key]["display_name"]
    words = re.split(r"[_\s]+", _strip_crop_prefix(raw_label))
    return " ".join(w.capitalize() for w in words if w) or raw_label


def disease_info(raw_or_key: str) -> Optional[dict]:
    """Reference entry (with its `key`) for a raw label, key or display name."""
    key = canonical_key(raw_or_key)
    if key is None:
        return None
    return {"key": key, **CUCUMBER_DISEASES[key]}
