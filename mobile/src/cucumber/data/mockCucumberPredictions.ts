import type { SavedCucumberPrediction } from "../types/cucumber";

export const MOCK_CUCUMBER_PREDICTIONS: SavedCucumberPrediction[] = [
  {
    id: "cuc-1",
    disease: "Powdery Mildew",
    scientificName: "Podosphaera xanthii",
    confidence: 94.2,
    severity: "Moderate",
    model: "AgriCare CucumberNet-v2 (Demo)",
    source: "mock",
    isHealthy: false,
    imageUri: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    symptoms: [
      "White powdery circular spots on upper leaf surfaces",
      "Chlorotic yellow patches around lesion perimeters",
    ],
    causes: [
      "High humidity and shaded lower vine canopy",
      "Moderate daytime temperatures (75°F)",
    ],
    treatment: [
      "Prune affected lower leaves",
      "Apply potassium bicarbonate or bio-fungicide spray",
    ],
    prevention: [
      "Improve vertical vine trellising",
      "Switch to soil-level drip irrigation",
    ],
    notes: "Demo scan generated for Cucumber Farm module.",
  },
  {
    id: "cuc-2",
    disease: "Healthy Cucumber Leaf",
    scientificName: "Cucumis sativus",
    confidence: 97.8,
    severity: "Mild",
    model: "AgriCare CucumberNet-v2 (Demo)",
    source: "mock",
    isHealthy: true,
    imageUri: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // Yesterday
    symptoms: ["No visible symptoms; leaf is vibrant green and intact."],
    causes: ["Optimal sunlight, proper spacing, and balanced nutrition."],
    treatment: ["Continue regular watering and organic nutrition schedule."],
    prevention: ["Inspect foliage weekly for early mildew signs."],
    notes: "Baseline healthy scan.",
  },
  {
    id: "cuc-3",
    disease: "Downy Mildew",
    scientificName: "Pseudoperonospora cubensis",
    confidence: 89.5,
    severity: "Severe",
    model: "AgriCare CucumberNet-v2 (Demo)",
    source: "mock",
    isHealthy: false,
    imageUri: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(), // 3 days ago
    symptoms: [
      "Angular yellow lesions constrained by leaf veins",
      "Purplish downy mold on underside of foliage",
    ],
    causes: ["Prolonged leaf wetness and cool humid mornings"],
    treatment: [
      "Rogue out severely infected vines immediately",
      "Apply preventative copper-based spray",
    ],
    prevention: [
      "Maximize row spacing for prompt drying",
      "Plant tolerant cucumber varieties",
    ],
    notes: "Critical alert flagged on Block C vines.",
  },
];
