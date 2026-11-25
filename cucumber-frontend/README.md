# AgriCare AI - Cucumber Disease Detection Frontend

This module provides the dedicated **Cucumber Disease Detection** frontend for **AgriCare AI**, integrated alongside the Tomato module.

## Supported Cucumber Diseases
1. **Powdery Mildew** (*Podosphaera xanthii*) - High Risk
2. **Downy Mildew** (*Pseudoperonospora cubensis*) - Severe Risk
3. **Anthracnose** (*Colletotrichum orbiculare*) - Moderate Risk
4. **Angular Leaf Spot** (*Pseudomonas syringae*) - Moderate Risk
5. **Cucumber Mosaic Virus** (CMV) - Severe Risk
6. **Belly Rot / Rhizoctonia** (*Rhizoctonia solani*) - Mild/Moderate
7. **Healthy Cucumber Leaf** - No Disease Detected

## Architecture
- `src/components/`: Reusable cucumber components (visual cards, leaf indicators, viewfinders, stats).
- `src/data/`: Comprehensive disease database with symptoms, causes, management, and mock records.
- `src/services/`: Independent prediction and history services (`cucumberPredictionService.ts`, `cucumberHistoryService.ts`).
- `src/screens/`: Dedicated Cucumber screens (Home, Scan, Preview, Analysis, Result, Treatment, History, Insights, Profile).
- `src/theme/`: Emerald/Forest green theme system aligned with AgriCare AI visual identity.
