import { GENDERS, VIBES, type ClientProfile, type Gender, type Vibe } from "@/lib/types";

export class ProfileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProfileError";
  }
}

export function parseMetric(value: string): number {
  const normalized = value
    .trim()
    .replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0))
    .replace(/．/g, ".")
    .replace(",", ".");
  return Number(normalized);
}

export function bmiOf(heightCm: number, weightKg: number): number {
  const meters = heightCm / 100;
  return weightKg / (meters * meters);
}

export function proportionBand(bmi: number): string {
  if (bmi < 18.5) return "Narrow frame";
  if (bmi < 25) return "Balanced frame";
  if (bmi < 30) return "Substantial frame";
  return "Broad frame";
}

export function assertProfile(input: unknown): ClientProfile {
  if (!input || typeof input !== "object") {
    throw new ProfileError("Profile is required.");
  }
  const value = input as Record<string, unknown>;
  const gender = value.gender;
  if (typeof gender !== "string" || !GENDERS.includes(gender as Gender)) {
    throw new ProfileError("Select a gender.");
  }
  const heightCm = typeof value.heightCm === "number" ? value.heightCm : Number(value.heightCm);
  const weightKg = typeof value.weightKg === "number" ? value.weightKg : Number(value.weightKg);
  if (!Number.isFinite(heightCm) || heightCm < 120 || heightCm > 230) {
    throw new ProfileError("Enter height between 120 and 230 cm.");
  }
  if (!Number.isFinite(weightKg) || weightKg < 30 || weightKg > 250) {
    throw new ProfileError("Enter weight between 30 and 250 kg.");
  }
  const vibe = value.vibe;
  if (typeof vibe !== "string" || !VIBES.includes(vibe as Vibe)) {
    throw new ProfileError("Select an atmosphere.");
  }
  const targetMuse = typeof value.targetMuse === "string" ? value.targetMuse.trim().slice(0, 80) : "";
  const bmi = Math.round(bmiOf(heightCm, weightKg) * 10) / 10;
  return {
    gender: gender as Gender,
    heightCm: Math.round(heightCm * 10) / 10,
    weightKg: Math.round(weightKg * 10) / 10,
    bmi,
    proportionBand: proportionBand(bmi),
    vibe: vibe as Vibe,
    targetMuse,
  };
}
