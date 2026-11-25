import type { CucumberDiseaseInfo } from "../types/cucumber";

export const CUCUMBER_DISEASES: Record<string, CucumberDiseaseInfo> = {
  powdery_mildew: {
    key: "powdery_mildew",
    displayName: "Powdery Mildew",
    scientificName: "Podosphaera xanthii",
    type: "Fungal (Ascomycete)",
    severityDefault: "Moderate",
    description:
      "A widespread fungal disease that manifests as talcum-powder-like white spots on the upper leaf surface, stems, and petioles of cucumber vines.",
    symptoms: [
      "White or dusty-grey powdery circular spots on upper leaf surfaces.",
      "Leaves turn chlorotic (yellow) and curl inwards as lesions expand.",
      "Premature leaf senescence leading to fruit sunscald.",
      "Stunted vine vigor and lower overall cucumber yield.",
    ],
    causes: [
      "Warm dry days combined with cool humid nights (70–80°F).",
      "Dense canopy with poor airflow allowing spore accumulation.",
      "Excessive nitrogen fertilization producing lush susceptible tissue.",
    ],
    management: [
      "Prune and remove heavily infected lower canopy leaves.",
      "Apply potassium bicarbonate or sulfur-based bio-fungicides at early onset.",
      "Ensure adequate vine spacing and trellis training for vertical aeration.",
    ],
    prevention: [
      "Select resistant cucumber cultivars (e.g., Marketmore 76, Diva).",
      "Avoid overhead sprinkler irrigation; use drip lines at the soil line.",
      "Implement strict 2–3 year crop rotation with non-cucurbit crops.",
    ],
  },
  downy_mildew: {
    key: "downy_mildew",
    displayName: "Downy Mildew",
    scientificName: "Pseudoperonospora cubensis",
    type: "Oomycete / Water Mold",
    severityDefault: "Severe",
    description:
      "One of the most destructive foliar cucurbit diseases, causing angular yellow patches bordered strictly by leaf veins and purplish-grey spore fuzz underneath.",
    symptoms: [
      "Distinct angular, yellow-to-brown lesions bounded strictly by major leaf veins.",
      "Purplish-grey or dark downy mold underneath the leaf during moist mornings.",
      "Rapid browning and necrosis of the entire leaf blade ('burn' appearance).",
      "Leaf curl and complete canopy defoliation in severe outbreaks.",
    ],
    causes: [
      "Prolonged moisture on leaves (dew, rain, overhead watering).",
      "Airborne sporangia travelling long distances on moist wind currents.",
      "Cool to moderate temperatures (60–75°F) with high relative humidity (>85%).",
    ],
    management: [
      "Immediately rogue and dispose of severely infected vines away from the field.",
      "Apply targeted copper fungicides or preventative phosphonates if caught early.",
      "Cease all sprinkler or overhead irrigation immediately.",
    ],
    prevention: [
      "Plant Downy Mildew tolerant hybrids.",
      "Maximize row spacing (minimum 4–5 feet between trellised rows).",
      "Apply organic bio-protectants (Bacillus subtilis) preventatively during rainy periods.",
    ],
  },
  anthracnose: {
    key: "anthracnose",
    displayName: "Anthracnose",
    scientificName: "Colletotrichum orbiculare",
    type: "Fungal",
    severityDefault: "Moderate",
    description:
      "A common cucurbit disease attacking foliage, stems, and fruit, characterized by water-soaked circular lesions that dry out and form 'shot-holes'.",
    symptoms: [
      "Water-soaked circular yellowish spots that enlarge and turn dark brown.",
      "Center of lesions dry up and drop out, creating ragged 'shot-hole' leaves.",
      "Elongated sunken dark lesions on stems and petioles.",
      "Circular sunken black lesions on developing cucumbers under wet conditions.",
    ],
    causes: [
      "Splashing rain or irrigation water transferring fungal conidia.",
      "Overwintering in crop residue and uncertified seed stock.",
      "Warm, wet weather between 75°F and 85°F.",
    ],
    management: [
      "Remove diseased foliage promptly during dry weather.",
      "Disinfect pruning shears and harvesting knives with 70% alcohol.",
      "Apply approved copper or chlorothalonil sprays if disease pressure is high.",
    ],
    prevention: [
      "Use certified disease-free cucumber seeds.",
      "Clean crop debris completely at season end.",
      "Maintain a 3-year crop rotation away from melons, squash, and cucumbers.",
    ],
  },
  angular_leaf_spot: {
    key: "angular_leaf_spot",
    displayName: "Angular Leaf Spot",
    scientificName: "Pseudomonas syringae pv. lachrymans",
    type: "Bacterial",
    severityDefault: "Moderate",
    description:
      "A bacterial disease causing angular water-soaked leaf spots and milky bacterial ooze under humid conditions, progressing to leaf perforations.",
    symptoms: [
      "Small water-soaked angular spots strictly limited by leaf vein structure.",
      "White crusty bacterial exudate drying on the lower leaf surface.",
      "Dead brown tissue falling out, leaving ragged, torn foliage.",
      "Circular chalky spots on cucumber fruit leading to internal soft rot.",
    ],
    causes: [
      "Infected seed or bacterial persistence in plant debris.",
      "Water splash, wind-driven rain, and machinery handling wet foliage.",
      "Warm humid field conditions.",
    ],
    management: [
      "Avoid touching or working in cucumber rows while vines are wet with dew.",
      "Apply fixed copper sprays combined with mancozeb upon initial symptoms.",
      "Rogue out heavily blighted vines to prevent field-wide spread.",
    ],
    prevention: [
      "Treat seeds with hot water or use certified pathogen-free stock.",
      "Drip irrigate at root zones only.",
      "Rotate with non-host crops (corn, legumes, brassicas) for 2 years.",
    ],
  },
  cucumber_mosaic_virus: {
    key: "cucumber_mosaic_virus",
    displayName: "Cucumber Mosaic Virus",
    scientificName: "Cucumber Mosaic Virus (CMV)",
    type: "Viral (Aphid-transmitted)",
    severityDefault: "Severe",
    description:
      "A systemic viral pathogen causing severe leaf distortion, mosaic mottling, plant stunting, and bitter, warty, discolored fruit.",
    symptoms: [
      "Interspersed dark green and light yellow mosaic patterns on leaves.",
      "Down-curling, puckering, and 'shoestring' narrowing of younger leaves.",
      "Shortened internodes leading to dense, stunted cucumber vines.",
      "Pale, knobby, warty fruit with mottled coloring and bitter taste.",
    ],
    causes: [
      "Non-persistent transmission by various aphid species within seconds of feeding.",
      "Perennial weed hosts surrounding the farm perimeter (clover, nightshades).",
      "Mechanical transmission during vine pruning.",
    ],
    management: [
      "Infected plants cannot be cured; remove and destroy diseased vines immediately.",
      "Do not compost infected foliage.",
      "Wash hands and sterilize all tools before handling healthy vines.",
    ],
    prevention: [
      "Grow CMV-resistant hybrid varieties.",
      "Use reflective silver mulch to deter aphid landings.",
      "Manage perimeter broadleaf weeds that serve as virus reservoirs.",
    ],
  },
  healthy: {
    key: "healthy",
    displayName: "Healthy Cucumber Leaf",
    scientificName: "Cucumis sativus",
    type: "Healthy - No Disease",
    severityDefault: "Mild",
    description:
      "The cucumber foliage exhibits vigorous deep-green pigmentation, uniform cellular texture, and zero signs of fungal, bacterial, or viral infection.",
    symptoms: [
      "Uniform deep green color across all leaf lobes.",
      "Intact vein network with no chlorosis or necrosis.",
      "Firm, well-hydrated leaf turgor without wilting.",
      "Absence of powdery spots, angular lesions, or downy growth.",
    ],
    causes: [
      "Balanced soil nutrients (adequate potassium, phosphorus, nitrogen).",
      "Proper drip irrigation and optimal root zone drainage.",
      "Good vertical trellis management allowing 360-degree sunlight penetration.",
    ],
    management: [
      "Maintain consistent soil moisture (1–1.5 inches of water per week).",
      "Scout lower leaf surfaces twice weekly for early pest/disease detection.",
      "Apply balanced organic fertilizer during flowering and fruit development.",
    ],
    prevention: [
      "Continue preventative crop monitoring and sanitization practices.",
      "Ensure good trellis airflow and weed control.",
    ],
  },
};

export function getCucumberDiseaseByKey(key: string): CucumberDiseaseInfo {
  const normalized = key.toLowerCase().replace(/[\s-]+/g, "_");
  return (
    CUCUMBER_DISEASES[normalized] ??
    Object.values(CUCUMBER_DISEASES).find((d) =>
      d.displayName.toLowerCase().includes(key.toLowerCase()),
    ) ??
    CUCUMBER_DISEASES.healthy
  );
}
