"""Cucumber request/response models (the cucumber API contract shown in /docs).

POST /predict/cucumber answers in snake_case, like POST /predict, because that
is what the app's cucumberPredictionService parses. Every other cucumber
endpoint answers in camelCase so the JSON matches the app's TypeScript types
(mobile/src/cucumber/types/cucumber.ts) field for field.
"""
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

from app.schemas import ClassScore

Severity = Literal["Mild", "Moderate", "Severe", "Unknown"]
SeverityStatus = Literal["assessed", "unavailable", "not_applicable"]
PredictionSource = Literal["mock", "api"]
RiskLevel = Literal["Low", "Moderate", "High"]


class CamelModel(BaseModel):
    """Serialises as camelCase; accepts both camelCase and snake_case input."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


# ---------- prediction ----------
class CucumberPredictionResponse(BaseModel):
    disease: str = Field(description="Disease key the app looks up, e.g. powdery_mildew")
    label: str = Field(description="Raw ML class label from the cucumber class_names.json")
    display_name: str = Field(description="Readable name, e.g. Powdery Mildew")
    scientific_name: Optional[str] = None
    confidence: float = Field(ge=0, le=1, description="Top-1 probability, 0..1")
    severity: Severity = Field(
        description="Image-based estimate; 'Unknown' unless severity_status is 'assessed'"
    )
    severity_status: SeverityStatus = Field(
        default="unavailable",
        description="assessed | unavailable (could not be measured reliably) | not_applicable (healthy)",
    )
    affected_area_percent: Optional[float] = Field(
        default=None, ge=0, le=100,
        description="Share of the visible leaf area showing symptoms, 0..100. Set only when assessed.",
    )
    severity_note: str = Field(default="", description="Method note or the reason severity is unavailable")
    model: str
    is_healthy: bool
    crop: Literal["cucumber"] = "cucumber"
    source: PredictionSource
    symptoms: list[str] = []
    causes: list[str] = []
    treatment: list[str] = []
    prevention: list[str] = []
    notes: Optional[str] = Field(default=None, description="Mock-model or low-confidence warning")
    top_predictions: list[ClassScore]
    inference_ms: float
    status: str = "success"
    is_mock: bool = False
    prediction_id: Optional[str] = Field(default=None, description="Set when saved to MongoDB")
    saved: bool = False
    created_at: datetime


class CucumberSeverityResponse(BaseModel):
    """POST /cucumber/severity: photo-only affected-area estimate (no diagnosis)."""

    severity: Severity = Field(description="'Unknown' unless severity_status is 'assessed'")
    severity_status: SeverityStatus
    affected_area_percent: Optional[float] = Field(default=None, ge=0, le=100)
    severity_note: str
    method: Literal["leaf_area"] = "leaf_area"


# ---------- history ----------
class SavedCucumberPrediction(CamelModel):
    """Same shape as SavedCucumberPrediction in the app. `confidence` is a
    percentage (0..100) and `disease` is the display name, as the app stores them."""

    id: str
    disease: str = Field(description="Display name, e.g. Powdery Mildew")
    scientific_name: Optional[str] = None
    label: str = Field(description="Disease key, e.g. powdery_mildew")
    confidence: float = Field(ge=0, le=100, description="Percentage, 0..100")
    severity: Severity
    # Absent on scans saved before image-based severity existed.
    severity_status: Optional[SeverityStatus] = None
    affected_area_percent: Optional[float] = Field(default=None, ge=0, le=100)
    model: str
    source: PredictionSource
    is_healthy: bool
    symptoms: list[str] = []
    causes: list[str] = []
    treatment: list[str] = []
    prevention: list[str] = []
    notes: Optional[str] = None
    image_uri: Optional[str] = Field(default=None, description="Always null: images are not stored")
    created_at: datetime


class CucumberPredictionList(CamelModel):
    total: int
    items: list[SavedCucumberPrediction]


# ---------- dashboard ----------
class TopDisease(CamelModel):
    key: str
    name: str
    count: int


class CucumberOverviewStats(CamelModel):
    """The app's CucumberOverviewStats plus the values behind the Home badges."""

    total_scans: int
    diseases_detected: int
    healthy_plants_count: int
    healthy_percentage: int
    active_alerts: int = Field(description="Severe scans in the last 7 days ('Attention' badge)")
    new_this_week: int = Field(description="Scans in the last 7 days ('+N new' badge)")
    top_disease: Optional[TopDisease] = Field(
        default=None, description="Most frequent disease in the last 30 days ('<name> Alert' badge)"
    )
    health_status: Literal["Optimal", "Attention", "Critical", "No data"] = Field(
        description="Badge on the healthy-percentage card"
    )


class WeeklyPoint(CamelModel):
    date: str = Field(description="YYYY-MM-DD in the caller's time zone")
    day: str = Field(description="Mon..Sun")
    scans: int
    healthy: int


class DistributionSlice(CamelModel):
    key: str
    name: str
    count: int
    pct: int
    is_healthy: bool


class Trends(CamelModel):
    scans_change_pct: Optional[int] = Field(
        description="Scans this period vs the previous period of equal length; null if no earlier scans"
    )
    healthy_change_points: Optional[int] = Field(
        description="Healthy % this week minus last week; null if either week has no scans"
    )
    pressure: Literal["None", "Low", "Moderate", "High"] = Field(
        description="Share of diseased scans in the period"
    )
    top_severe_disease: Optional[str] = Field(description="Most frequent Severe disease in the period")


class Recommendation(CamelModel):
    title: str
    text: str
    disease_key: Optional[str] = None
    basis: str = "rule-based: most frequent finding in the period + its reference advice"


class CucumberInsights(CamelModel):
    period_days: int
    stats: CucumberOverviewStats
    trends: Trends
    weekly: list[WeeklyPoint] = Field(description="Last 7 days, oldest first")
    distribution: list[DistributionSlice] = Field(description="Findings in the period, largest first")
    recommendation: Recommendation


# ---------- model / reference ----------
class CucumberModelClass(CamelModel):
    label: str
    key: str
    display_name: str
    is_healthy: bool
    has_reference: bool = Field(description="False if the app has no symptoms/treatment for it")


class CucumberModelInfo(CamelModel):
    loaded: bool
    is_mock: bool
    name: str
    diseases_covered: int = Field(description="Classes the model can return, excluding healthy")
    classes: list[CucumberModelClass]
    error: Optional[str] = None


class CucumberDiseaseInfo(CamelModel):
    """Same shape as CucumberDiseaseInfo in the app."""

    key: str
    display_name: str
    scientific_name: str
    type: str
    severity_default: Severity
    description: str
    symptoms: list[str]
    causes: list[str]
    management: list[str]
    prevention: list[str]


# ---------- risk ----------
class DiseaseRisk(CamelModel):
    key: str
    name: str
    level: RiskLevel
    reason: str


class CucumberRiskResponse(CamelModel):
    temperature_c: float
    humidity_pct: float
    leaf_wet_hours: Optional[float] = None
    overall: RiskLevel
    risks: list[DiseaseRisk]
    humidity_alert: bool = Field(description="Humidity is above the farm's alert threshold")
    basis: str


# ---------- profile / farm ----------
IrrigationMethod = Literal["drip", "sprinkler", "furrow", "manual", "other"]


class ProfileUpdate(CamelModel):
    name: Optional[str] = Field(default=None, max_length=80)
    location: Optional[str] = Field(default=None, max_length=120)


class Profile(CamelModel):
    name: Optional[str] = None
    location: Optional[str] = None
    avatar_initial: str = Field(description="First letter of the name, or 'F'")
    updated_at: Optional[datetime] = None


class FarmSettingsUpdate(CamelModel):
    plot_size_acres: Optional[float] = Field(default=None, gt=0, le=100000)
    setup_type: Optional[str] = Field(default=None, max_length=60, description="e.g. Trellis")
    irrigation_method: Optional[IrrigationMethod] = None
    humidity_alerts_enabled: Optional[bool] = None
    humidity_threshold_pct: Optional[int] = Field(default=None, ge=30, le=100)


class FarmSettings(CamelModel):
    plot_size_acres: Optional[float] = None
    setup_type: Optional[str] = None
    irrigation_method: Optional[IrrigationMethod] = None
    humidity_alerts_enabled: bool = True
    humidity_threshold_pct: int = 80
    updated_at: Optional[datetime] = None
