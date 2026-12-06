import type { Analysis, CardStatus, Challenger } from "@/lib/types";

export function statusFor(score: number): CardStatus {
  return score >= 85 ? "NEVER DECLINES" : "HIGH POTENTIAL • UPGRADE READY";
}

export function seasonToken(season: string): string {
  const value = season.toLowerCase();
  if (value.includes("winter") || value.includes("冬")) return "Winter";
  if (value.includes("summer") || value.includes("夏")) return "Summer";
  if (value.includes("autumn") || value.includes("fall") || value.includes("秋")) return "Autumn";
  if (value.includes("spring") || value.includes("春")) return "Spring";
  return "Color";
}

export function museToken(name: string): string {
  const ascii = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const parts = ascii.split(/\s+/).filter(Boolean);
  const last = parts[parts.length - 1] ?? "Muse";
  const clean = last.replace(/[^a-zA-Z]/g, "");
  return (clean || "Muse").slice(0, 24);
}

export function buildRef(analysis: Analysis): string {
  const status = analysis.currentScore >= 85 ? "NeverDeclines" : "HighPotential";
  return [
    analysis.currentScore,
    status,
    seasonToken(analysis.personalColor.season),
    museToken(analysis.naturalStyleMuse.name),
  ].join("_");
}

export function parseRef(ref: string | null): Challenger | null {
  if (!ref) return null;
  const parts = ref.split("_").filter(Boolean);
  if (parts.length < 4) return null;
  const score = Number(parts[0]);
  if (!Number.isInteger(score) || score < 0 || score > 100) return null;
  const cardStatus: CardStatus | null =
    parts[1] === "NeverDeclines"
      ? "NEVER DECLINES"
      : parts[1] === "HighPotential"
        ? "HIGH POTENTIAL • UPGRADE READY"
        : null;
  if (!cardStatus) return null;
  const season = parts[2]?.replace(/[^a-zA-Z]/g, "");
  const muse = parts
    .slice(3)
    .join(" ")
    .replace(/[^a-zA-Z\s-]/g, "")
    .trim();
  if (!season || !muse) return null;
  return { score, cardStatus, season, muse: muse.slice(0, 40) };
}
