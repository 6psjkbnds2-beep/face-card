import { useId } from "react";
import { Radar } from "@/components/Radar";
import type { Analysis, Challenger } from "@/lib/types";

function CardChip() {
  const rawId = useId().replace(/:/g, "");
  return (
    <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true">
      <defs>
        <linearGradient id={rawId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.5" stopColor="#8F8F8F" />
          <stop offset="1" stopColor="#F4F4F4" />
        </linearGradient>
      </defs>
      <rect x="0.75" y="0.75" width="44.5" height="32.5" rx="5" fill="#121214" stroke={`url(#${rawId})`} />
      <path d="M0 12h46M0 22h46M16 0.5v33M31 0.5v33" stroke="#E4E4E4" strokeOpacity="0.55" />
    </svg>
  );
}

function Label({ children }: { children: string }) {
  return <p className="text-[10px] tracking-[0.32em] text-white/45">{children}</p>;
}

export function BlackCard({ analysis, kicker = "YOUR CARD" }: { analysis: Analysis; kicker?: string }) {
  const serial = String(analysis.currentScore).padStart(2, "0");
  return (
    <article className="silver-frame relative overflow-hidden px-5 pb-5 pt-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label>{kicker}</Label>
          <h2 className="font-display foil-text mt-2 text-4xl leading-none">FACE CARD</h2>
        </div>
        <CardChip />
      </div>

      <div className="mt-6">
        <Label>CARD STATUS</Label>
        <p className="font-display mt-2 text-[1.7rem] leading-tight tracking-wide">{analysis.cardStatus}</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 border-y border-white/15 py-4">
        <div>
          <p className="font-display text-6xl leading-none">{analysis.currentScore}</p>
          <Label>PRESENT</Label>
        </div>
        <div>
          <p className="font-display foil-text text-6xl leading-none">{analysis.potentialScore}</p>
          <Label>POTENTIAL</Label>
        </div>
      </div>

      <div className="mt-5">
        <Label>TO CLOSE THE GAP</Label>
        <ul className="mt-2 space-y-1.5">
          {analysis.scoreGapBreakdown.map((item) => (
            <li key={item} className="text-sm text-white/85">
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-5">
        <Label>BONE & FACE</Label>
        <p className="mt-2 text-sm tracking-wide">{analysis.bodyAndFaceType.name}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/65">{analysis.bodyAndFaceType.line}</p>
      </div>

      <div className="mt-5">
        <Label>PERSONAL COLOR</Label>
        <p className="mt-2 text-sm">{analysis.personalColor.season}</p>
        <p className="mt-1 text-xs tracking-wide text-white/60">
          {analysis.personalColor.undertone} · {analysis.personalColor.bestMetal}
        </p>
        <div className="mt-3 flex gap-3">
          {analysis.personalColor.bestColors.map((color) => (
            <div key={color} className="min-w-0">
              <div className="h-8 w-8 border border-white/30" style={{ backgroundColor: color }} />
              <p className="mt-1 text-[9px] tracking-wider text-white/45">{color}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4">
        <div>
          <div className="flex items-baseline justify-between gap-3">
            <Label>NATURAL MUSE</Label>
            <p className="text-sm tracking-widest text-white/80">{analysis.naturalStyleMuse.match}%</p>
          </div>
          <p className="font-display mt-1 text-3xl leading-none">{analysis.naturalStyleMuse.name}</p>
        </div>
        {analysis.targetMuseMatch ? (
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <Label>TARGET MUSE</Label>
              <p className="text-sm tracking-widest text-white/80">{analysis.targetMuseMatch.match}%</p>
            </div>
            <p className="font-display mt-1 text-3xl leading-none">{analysis.targetMuseMatch.name}</p>
            <p className="mt-1 text-sm leading-relaxed text-white/65">{analysis.targetMuseMatch.line}</p>
          </div>
        ) : null}
      </div>

      <div className="mt-5">
        <p className="text-sm tracking-[0.18em]">{analysis.styleArchetype.name}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/65">{analysis.styleArchetype.line}</p>
        <p className="mt-3 text-xs tracking-[0.16em] text-white/75">{analysis.iconicHouses.join("  ·  ")}</p>
      </div>

      <div className="mt-4">
        <Radar metrics={analysis.radarMetrics} />
      </div>

      <div className="mt-2 flex items-center justify-between text-[10px] tracking-[0.28em] text-white/40">
        <span>••••  ••••  ••••  {serial}</span>
        <span>NEVER STORED</span>
      </div>
    </article>
  );
}

export function ChallengerCard({ challenger }: { challenger: Challenger }) {
  return (
    <article className="silver-frame px-5 py-5">
      <div className="flex items-start justify-between">
        <div>
          <Label>CHALLENGER</Label>
          <p className="font-display mt-2 text-6xl leading-none">{challenger.score}</p>
        </div>
        <CardChip />
      </div>
      <p className="mt-4 text-[11px] tracking-[0.18em]">{challenger.cardStatus}</p>
      <p className="font-display mt-4 text-3xl leading-none">{challenger.muse}</p>
      <p className="mt-2 text-[10px] tracking-[0.22em] text-white/55">{challenger.season.toUpperCase()} PALETTE</p>
    </article>
  );
}
