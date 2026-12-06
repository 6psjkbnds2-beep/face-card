import type { Analysis, StoredProfile } from "@/lib/types";

const KEY = "facecard.v1.sessionReading";

export type SessionReading = {
  analysis: Analysis;
  profile: StoredProfile;
};

export function saveReading(reading: SessionReading) {
  sessionStorage.setItem(KEY, JSON.stringify(reading));
}

export function loadReading(): SessionReading | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SessionReading;
    if (!parsed?.analysis || typeof parsed.analysis.currentScore !== "number" || !parsed.profile) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
