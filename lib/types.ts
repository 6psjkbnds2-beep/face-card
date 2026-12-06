export const GENDERS = ["Male", "Female", "Non-binary"] as const;
export type Gender = (typeof GENDERS)[number];

export const VIBES = [
  "Minimal Luxury",
  "Parisian Mode",
  "Old Money",
  "Streetwear",
  "Clean Casual",
] as const;
export type Vibe = (typeof VIBES)[number];

export type ClientProfile = {
  gender: Gender;
  heightCm: number;
  weightKg: number;
  bmi: number;
  proportionBand: string;
  vibe: Vibe;
  targetMuse: string;
};

export type StoredProfile = {
  gender: Gender;
  heightCm: number;
  weightKg: number;
  vibe: Vibe;
  targetMuse: string;
};

export type RadarMetrics = {
  faceHairHarmony: number;
  proportionRatio: number;
  silhouetteFit: number;
  colorHarmony: number;
  auraPolish: number;
};

export type CardStatus = "NEVER DECLINES" | "HIGH POTENTIAL • UPGRADE READY";

export type Analysis = {
  currentScore: number;
  potentialScore: number;
  cardStatus: CardStatus;
  scoreGapBreakdown: string[];
  bodyAndFaceType: { name: string; line: string };
  personalColor: {
    season: string;
    undertone: string;
    bestMetal: string;
    bestColors: string[];
  };
  naturalStyleMuse: { name: string; match: number };
  targetMuseMatch: { name: string; match: number; line: string } | null;
  styleArchetype: { name: string; line: string };
  iconicHouses: string[];
  radarMetrics: RadarMetrics;
  lockedStylistBlueprint: {
    silhouetteAndFitRecipe: string;
    barberOrderCard: { title: string; lines: string[] };
    makeupAndGroomingGuide: string;
    targetMuseBridge: { headline: string; steps: string[] };
    immediateFixes: string[];
  };
};

export type Challenger = {
  score: number;
  cardStatus: CardStatus;
  season: string;
  muse: string;
};

export type BuyPass = {
  verdict: "BUY" | "PASS";
  title: string;
  line: string;
  colorNote: string;
  fitNote: string;
};

export type BuyPassContext = {
  gender: string;
  heightCm: number | null;
  vibe: string;
  season: string;
  undertone: string;
  bestMetal: string;
  bestColors: string[];
  archetype: string;
  houses: string[];
};
