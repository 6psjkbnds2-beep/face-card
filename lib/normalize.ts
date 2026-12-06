import { statusFor } from "@/lib/ref";
import type { Analysis, BuyPass, RadarMetrics } from "@/lib/types";

function text(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function lines(value: unknown, fallback: string[], max: number): string[] {
  const source = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split("\n")
      : [];
  const cleaned = source
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean)
    .slice(0, max);
  return cleaned.length > 0 ? cleaned : fallback;
}

function score(value: unknown): number | null {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(number)) return null;
  return Math.max(0, Math.min(100, Math.round(number)));
}

function bounded(value: unknown, fallback: number): number {
  return score(value) ?? fallback;
}

function hexColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const match = value.trim().match(/^#?[0-9a-fA-F]{6}$/);
  if (!match) return fallback;
  const raw = value.trim();
  return (raw.startsWith("#") ? raw : `#${raw}`).toUpperCase();
}

function named(value: unknown, fallbackName: string, fallbackLine: string) {
  if (typeof value === "string" && value.trim()) {
    const [name, ...rest] = value.split(/—|-/);
    return {
      name: (name || fallbackName).trim().slice(0, 80),
      line: rest.join("—").trim().slice(0, 220) || fallbackLine,
    };
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return {
      name: text(record.name, fallbackName).slice(0, 80),
      line: text(record.line ?? record.summary ?? record.reason, fallbackLine).slice(0, 240),
    };
  }
  return { name: fallbackName, line: fallbackLine };
}

function radar(value: unknown): RadarMetrics {
  const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return {
    faceHairHarmony: bounded(record.faceHairHarmony, 60),
    proportionRatio: bounded(record.proportionRatio, 60),
    silhouetteFit: bounded(record.silhouetteFit, 60),
    colorHarmony: bounded(record.colorHarmony, 60),
    auraPolish: bounded(record.auraPolish, 60),
  };
}

export function normalizeAnalysis(raw: unknown, targetMuse: string): Analysis {
  if (!raw || typeof raw !== "object") {
    throw new Error("The reading came back unreadable. Your photos were discarded.");
  }
  const record = raw as Record<string, unknown>;
  const currentScore = score(record.currentScore);
  if (currentScore === null) {
    throw new Error("The reading did not include a score. Your photos were discarded.");
  }
  const potentialFloor = score(record.potentialScore) ?? Math.min(100, currentScore + 8);
  const potentialScore = Math.max(currentScore, potentialFloor);
  const color = record.personalColor && typeof record.personalColor === "object"
    ? (record.personalColor as Record<string, unknown>)
    : {};
  const palette = Array.isArray(color.bestColors) ? color.bestColors : [];
  const fallbackPalette = ["#0A0A0A", "#FFFFFF", "#1E3A8A"];
  const bestColors = [0, 1, 2].map((index) => hexColor(palette[index], fallbackPalette[index]));
  const muse = record.naturalStyleMuse && typeof record.naturalStyleMuse === "object"
    ? (record.naturalStyleMuse as Record<string, unknown>)
    : {};
  const requested = targetMuse.trim();
  let targetMuseMatch: Analysis["targetMuseMatch"] = null;
  if (requested) {
    const match = record.targetMuseMatch && typeof record.targetMuseMatch === "object"
      ? (record.targetMuseMatch as Record<string, unknown>)
      : {};
    targetMuseMatch = {
      name: text(match.name, requested).slice(0, 80),
      match: bounded(match.match, 0),
      line: text(match.line, "A measured distance from this muse.").slice(0, 220),
    };
  }
  const blueprint = record.lockedStylistBlueprint && typeof record.lockedStylistBlueprint === "object"
    ? (record.lockedStylistBlueprint as Record<string, unknown>)
    : {};
  const barber = blueprint.barberOrderCard && typeof blueprint.barberOrderCard === "object"
    ? (blueprint.barberOrderCard as Record<string, unknown>)
    : { lines: blueprint.barberOrderCard };
  const bridge = blueprint.targetMuseBridge && typeof blueprint.targetMuseBridge === "object"
    ? (blueprint.targetMuseBridge as Record<string, unknown>)
    : {};

  return {
    currentScore,
    potentialScore,
    cardStatus: statusFor(currentScore),
    scoreGapBreakdown: lines(record.scoreGapBreakdown, ["Finish the line +0", "Color discipline +0", "Grooming clarity +0"], 3),
    bodyAndFaceType: named(record.bodyAndFaceType, "UNCLASSIFIED LINE", "The photographs did not settle a bone and face type."),
    personalColor: {
      season: text(color.season, "Cool Winter (ブルベ冬)").slice(0, 80),
      undertone: text(color.undertone, "Cool / Blue-base").slice(0, 80),
      bestMetal: text(color.bestMetal, "Silver / Platinum").slice(0, 60),
      bestColors,
    },
    naturalStyleMuse: {
      name: text(muse.name, "Unassigned").slice(0, 80),
      match: bounded(muse.match, 0),
    },
    targetMuseMatch,
    styleArchetype: named(record.styleArchetype, "QUIET LUXURY", "A cleaner line will do more than another trend."),
    iconicHouses: lines(record.iconicHouses, ["Saint Laurent", "Celine"], 3),
    radarMetrics: radar(record.radarMetrics),
    lockedStylistBlueprint: {
      silhouetteAndFitRecipe: text(
        blueprint.silhouetteAndFitRecipe,
        "Keep the shoulder exact, the trouser hem at the shoe, and the cloth matte.",
      ).slice(0, 900),
      barberOrderCard: {
        title: text(barber.title, "Order card").slice(0, 80),
        lines: lines(barber.lines, ["Keep the outline clean.", "No extra volume at the crown."], 6),
      },
      makeupAndGroomingGuide: text(
        blueprint.makeupAndGroomingGuide,
        "Groom the brows, even the skin, and let the metal match the season.",
      ).slice(0, 900),
      targetMuseBridge: {
        headline: text(bridge.headline, requested ? `Toward ${requested}` : "Atelier aura").slice(0, 90),
        steps: lines(bridge.steps, ["Fix the hair outline.", "Correct the hem.", "Edit the palette to three colors."], 3),
      },
      immediateFixes: lines(blueprint.immediateFixes, ["Clean the hairline.", "Press the clothes.", "Match the metal to the season."], 3),
    },
  };
}

export function normalizeBuyPass(raw: unknown): BuyPass {
  if (!raw || typeof raw !== "object") {
    throw new Error("The verdict came back unreadable. The product image was discarded.");
  }
  const record = raw as Record<string, unknown>;
  return {
    verdict: record.verdict === "BUY" ? "BUY" : "PASS",
    title: text(record.title, "This piece").slice(0, 80),
    line: text(record.line, "It does not earn a place yet.").slice(0, 240),
    colorNote: text(record.colorNote, "The color does not clearly serve the season.").slice(0, 220),
    fitNote: text(record.fitNote, "The proportion is unresolved.").slice(0, 220),
  };
}
