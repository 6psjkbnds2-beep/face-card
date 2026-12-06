export type CreditState = {
  freeRemaining: number;
  premium: boolean;
  premiumScans: number;
  shareUsed: boolean;
};

const KEYS = {
  init: "facecard.v1.init",
  free: "facecard.v1.freeRemaining",
  premium: "facecard.v1.premium",
  premiumScans: "facecard.v1.premiumScans",
  shareUsed: "facecard.v1.shareUsed",
  granted: "facecard.v1.premiumGranted",
};

const EMPTY: CreditState = {
  freeRemaining: 1,
  premium: false,
  premiumScans: 0,
  shareUsed: false,
};

function write(state: CreditState) {
  localStorage.setItem(KEYS.free, String(state.freeRemaining));
  localStorage.setItem(KEYS.premium, state.premium ? "1" : "0");
  localStorage.setItem(KEYS.premiumScans, String(state.premiumScans));
  localStorage.setItem(KEYS.shareUsed, state.shareUsed ? "1" : "0");
}

export function readCredits(): CreditState {
  if (typeof window === "undefined") return EMPTY;
  if (!localStorage.getItem(KEYS.init)) {
    localStorage.setItem(KEYS.init, "1");
    write(EMPTY);
    return EMPTY;
  }
  return {
    freeRemaining: Math.max(0, Number(localStorage.getItem(KEYS.free) ?? "0") || 0),
    premium: localStorage.getItem(KEYS.premium) === "1",
    premiumScans: Math.max(0, Number(localStorage.getItem(KEYS.premiumScans) ?? "0") || 0),
    shareUsed: localStorage.getItem(KEYS.shareUsed) === "1",
  };
}

export function scansAvailable(state: CreditState): number {
  return state.freeRemaining + (state.premium ? state.premiumScans : 0);
}

export function consumeScan(): CreditState {
  const state = readCredits();
  if (state.freeRemaining > 0) state.freeRemaining -= 1;
  else if (state.premium && state.premiumScans > 0) state.premiumScans -= 1;
  write(state);
  return state;
}

export function grantShareScan(): { ok: boolean; state: CreditState } {
  const state = readCredits();
  if (state.shareUsed) return { ok: false, state };
  state.shareUsed = true;
  state.freeRemaining += 1;
  write(state);
  return { ok: true, state };
}

export function grantPremium(): CreditState {
  const state = readCredits();
  state.premium = true;
  if (localStorage.getItem(KEYS.granted) !== "1") {
    state.premiumScans += 5;
    localStorage.setItem(KEYS.granted, "1");
  }
  write(state);
  return state;
}

export function creditLine(state: CreditState): string {
  if (state.premium) {
    return `Pass active · ${state.premiumScans} reading${state.premiumScans === 1 ? "" : "s"} left`;
  }
  return `${state.freeRemaining} complimentary reading${state.freeRemaining === 1 ? "" : "s"}`;
}
