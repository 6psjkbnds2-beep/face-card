"use client";
import React, { useState, useEffect } from "react";
import { ShieldCheck, Lock, Share2, Users, Upload, ArrowRight, Crown, Sparkles, Wifi, Shirt, Scissors, AlertTriangle, Calendar } from "lucide-react";

const STRIPE = "https://buy.stripe.com/3cIeVf1tlaEhf2ddQHb7y01";

export function FaceCardApp() {
  const [step, setStep] = useState<"input" | "analyzing" | "result">("input");
  const [gender, setGender] = useState("Male");
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("62");
  const [vibe, setVibe] = useState("Parisian Mode");
  const [targetMuse, setTargetMuse] = useState("");
  const [img, setImg] = useState<string | null>(null);
  const [scans, setScans] = useState(1);
  const [unlocked, setUnlocked] = useState(false);
  const [shared, setShared] = useState(false);
  const [modal, setModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resData, setResData] = useState<any>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("unlocked") === "1") {
      localStorage.setItem("fc_u", "1"); localStorage.setItem("fc_s", "5");
      setUnlocked(true); setScans(5); window.history.replaceState({}, "", "/");
    } else {
      if (localStorage.getItem("fc_s") !== null) setScans(Number(localStorage.getItem("fc_s")));
      if (localStorage.getItem("fc_u") === "1") setUnlocked(true);
    }
    if (localStorage.getItem("fc_sh") === "1") setShared(true);
  }, []);

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader(); r.onloadend = () => setImg(r.result as string); r.readAsDataURL(f);
  };

  const analyze = async () => {
    if (!img) return alert("Please upload a photo first.");
    if (!unlocked && scans <= 0) return setModal(true);
    setStep("analyzing");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gender, height: Number(height), weight: Number(weight), desiredVibe: vibe, targetMuse, images: [img] }),
      });
      const data = await res.json();
      setResData(data.result || data);
      if (!unlocked) { const next = Math.max(0, scans - 1); setScans(next); localStorage.setItem("fc_s", String(next)); }
      setImg(null); setStep("result");
    } catch { alert("Analysis failed. Try again."); setStep("input"); }
  };

  const r = resData || {};
  const bp = r.lockedStylistBlueprint || {};
  const cur = Number(r.currentScore || 82);
  const pot = Number(r.potentialScore || 95);

  return (
    <div className="min-h-screen bg-[#040406] text-white font-sans pb-24">
      <div className="bg-zinc-950 border-b border-amber-500/20 px-4 py-2 text-center text-[10px] tracking-[0.18em] uppercase text-amber-200/80 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span>Private Atelier • Photos Processed In-Memory &amp; Purged</span>
      </div>

      <header className="max-w-md mx-auto px-5 pt-7 pb-5 flex items-center justify-between border-b border-zinc-900">
        <div>
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-400" />
            <h1 className="text-xl font-black tracking-[0.35em] bg-gradient-to-r from-white via-amber-100 to-amber-400 bg-clip-text text-transparent">FACE CARD</h1>
          </div>
          <p className="text-[9px] tracking-[0.25em] text-zinc-500 mt-1 uppercase">Centurion Aesthetic &amp; Proportion Dossier</p>
        </div>
        <span className="border border-amber-400/50 bg-amber-500/10 text-amber-300 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
          {unlocked ? "VIP BLACK" : scans + " Free"}
        </span>
      </header>

      <main className="max-w-md mx-auto px-5 pt-6">
        {step === "input" && (
          <div className="space-y-5">
            <div className="p-6 rounded-3xl border border-amber-500/30 bg-gradient-to-b from-zinc-900/95 via-zinc-950 to-black shadow-[0_15px_50px_rgba(212,175,55,0.1)] space-y-5">
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                <p className="text-[10px] uppercase tracking-[0.28em] text-amber-400 font-bold">01 • Member Biometrics</p>
                <span className="text-[10px] font-mono text-zinc-500">VIP-2026</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {["Male", "Female", "Non-binary"].map((g) => (
                  <button key={g} onClick={() => setGender(g)} className={"py-2.5 text-xs rounded-xl border transition-all " + (gender === g ? "bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 text-black font-extrabold border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.35)]" : "bg-black/80 text-zinc-400 border-zinc-800")}>{g}</button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-black/80 border border-zinc-800 rounded-2xl p-3">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Height (cm)</p>
                  <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full bg-transparent text-base font-bold text-amber-100 outline-none" />
                </div>
                <div className="bg-black/80 border border-zinc-800 rounded-2xl p-3">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Weight (kg)</p>
                  <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full bg-transparent text-base font-bold text-amber-100 outline-none" />
                </div>
              </div>

              <div className="bg-black/80 border border-zinc-800 rounded-2xl p-3">
                <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Target Aesthetic Archetype</p>
                <select value={vibe} onChange={(e) => setVibe(e.target.value)} className="w-full bg-transparent text-sm font-semibold text-amber-100 outline-none">
                  <option className="bg-zinc-950">Parisian Mode</option>
                  <option className="bg-zinc-950">Minimal Luxury</option>
                  <option className="bg-zinc-950">Old Money</option>
                  <option className="bg-zinc-950">K-Pop Idol</option>
                  <option className="bg-zinc-950">Clean Aesthetic</option>
                  <option className="bg-zinc-950">Streetwear</option>
                  <option className="bg-zinc-950">Y2K / Cyber</option>
                </select>
              </div>

              <div className="bg-black/80 border border-zinc-800 rounded-2xl p-3">
                <p className="text-[9px] uppercase tracking-[0.2em] text-zinc-500 mb-1">Target Muse Icon (Optional)</p>
                <input type="text" placeholder="e.g. Timothée Chalamet, Jennie, Bella Hadid" value={targetMuse} onChange={(e) => setTargetMuse(e.target.value)} className="w-full bg-transparent text-sm text-white placeholder:text-zinc-600 outline-none" />
              </div>
            </div>

            <div className="p-6 rounded-3xl border border-amber-500/30 bg-gradient-to-b from-zinc-900/95 to-black space-y-3">
              <p className="text-[10px] uppercase tracking-[0.28em] text-amber-400 font-bold">02 • Facial &amp; Silhouette Scan</p>
              <label className="flex flex-col items-center justify-center border border-dashed border-amber-400/50 rounded-2xl p-7 cursor-pointer bg-black/60">
                {img ? React.createElement("img", { src: img, alt: "Preview", className: "h-40 object-cover rounded-xl border border-amber-400/50" }) : React.createElement(React.Fragment, null, React.createElement(Upload, { className: "w-7 h-7 text-amber-400 mb-2" }), React.createElement("span", { className: "text-xs font-semibold text-amber-100" }, "Tap to Upload Portrait"), React.createElement("span", { className: "text-[10px] text-zinc-500 mt-1" }, "Encrypted & Permanently Deleted After Scan"))}
                <input type="file" accept="image/*" onChange={onFile} className="hidden" />
              </label>
            </div>

            <button onClick={analyze} className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 text-black font-black text-xs tracking-[0.25em] uppercase flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(251,191,36,0.4)]">
              Issue My Black Face Card <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === "analyzing" && (
          <div className="py-28 text-center space-y-4">
            <div className="w-12 h-12 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs tracking-[0.28em] uppercase text-amber-300 font-bold">Minting Your VIP Card...</p>
            <p className="text-[11px] text-zinc-500">Calculating golden ratios, undertone &amp; styling delta</p>
          </div>
        )}

        {step === "result" && (
          <div className="space-y-5">
            <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-zinc-900 via-[#08080A] to-black border border-amber-400/70 shadow-[0_15px_50px_rgba(212,175,55,0.25)] space-y-5">
              <div className="flex justify-between items-start border-b border-amber-500/20 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-8 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 border border-amber-100/60 flex items-center justify-center">
                    <div className="w-7 h-5 border border-black/30 rounded-sm" />
                  </div>
                  <div>
                    <p className="text-[9px] tracking-[0.28em] text-amber-400/80 uppercase">Centurion Status</p>
                    <p className="text-sm font-black tracking-[0.2em] text-amber-100">{(r.cardStatus || "NEVER DECLINES").toUpperCase()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-amber-400">
                  <Wifi className="w-4 h-4 rotate-90 opacity-70" />
                  <Crown className="w-6 h-6" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 items-end">
                <div>
                  <p className="text-[9px] tracking-[0.22em] text-zinc-400 uppercase">Current Score</p>
                  <p className="text-5xl font-black text-white mt-0.5">{cur}<span className="text-sm text-zinc-500 font-normal">/100</span></p>
                </div>
                <div className="border-l border-amber-500/20 pl-4">
                  <p className="text-[9px] tracking-[0.22em] text-amber-400 uppercase">Potential Ceiling</p>
                  <p className="text-5xl font-black bg-gradient-to-r from-amber-200 to-amber-500 bg-clip-text text-transparent mt-0.5">{pot}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] tracking-widest uppercase">
                  <span className="text-zinc-400">Unlockable Aesthetic Delta</span>
                  <span className="text-amber-300 font-bold">+{Math.max(5, pot - cur)} PTS AVAILABLE</span>
                </div>
                <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                  <div className="h-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500" style={{ width: pot + "%" }} />
                </div>
              </div>

              {r.aiVerdict && (
                <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-3.5 space-y-1">
                  <p className="text-[9px] font-bold tracking-[0.22em] text-amber-300 uppercase flex items-center gap-1"><Sparkles className="w-3 h-3" /> AI Stylist Verdict</p>
                  <p className="text-xs text-amber-50/95 leading-relaxed">&ldquo;{r.aiVerdict}&rdquo;</p>
                </div>
              )}

              <div className="space-y-2 pt-2 border-t border-zinc-800/80 text-xs">
                <div className="flex justify-between"><span className="text-zinc-400">Personal Color</span><span className="font-semibold text-amber-100">{r.personalColor?.season || "Cool Winter"} • {r.personalColor?.bestMetal || "Silver"}</span></div>
                <div className="flex justify-between"><span className="text-zinc-400">Natural Muse</span><span className="font-semibold text-white">{r.naturalStyleMuse?.name || "Icon"} ({r.naturalStyleMuse?.match || 89}%)</span></div>
                {r.targetMuseMatch && <div className="flex justify-between"><span className="text-zinc-400">Target Icon Match</span><span className="font-semibold text-emerald-400">{r.targetMuseMatch.match}%</span></div>}
              </div>

              <div className="bg-black/80 border border-amber-500/30 rounded-2xl p-3.5 flex justify-between items-center">
                <div>
                  <p className="text-[9px] tracking-[0.22em] text-amber-400/80 uppercase">Signature Archetype</p>
                  <p className="text-sm font-extrabold tracking-wider text-white mt-0.5">{(r.styleArchetype || "SHARP PARISIAN MODE").toUpperCase()}</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">{(r.iconicHouses || ["Saint Laurent", "Celine"]).join(" • ")}</p>
                </div>
                <span className="text-[10px] font-mono text-amber-400/70 tracking-widest">NO. 001•VIP</span>
              </div>
            </div>

            <button onClick={() => { navigator.clipboard?.writeText(window.location.origin + "/?ref=" + cur); setCopied(true); }} className="w-full py-3.5 rounded-2xl border border-amber-500/40 bg-zinc-950 text-amber-200 text-xs font-bold tracking-[0.18em] uppercase flex items-center justify-center gap-2">
              <Users className="w-4 h-4" /> {copied ? "VIP Challenge Link Copied!" : "Challenge a Friend (VS Compare)"}
            </button>

            <div className="rounded-3xl border border-amber-500/35 bg-gradient-to-b from-zinc-900/90 to-black p-5 space-y-4">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                <div>
                  <p className="text-xs font-extrabold tracking-[0.18em] text-amber-300 uppercase">Full Stylist Blueprint</p>
                  <p className="text-[10px] text-zinc-500">6-Point Personal Transformation Dossier</p>
                </div>
                {!unlocked && <Lock className="w-4 h-4 text-amber-400" />}
              </div>
              <div className={"space-y-3 text-xs " + (!unlocked ? "blur-[5px] select-none opacity-65" : "")}>
                <div className="p-3.5 rounded-2xl bg-black/70 border border-zinc-800"><p className="text-[10px] font-bold text-amber-300 uppercase mb-1 flex items-center gap-1"><Shirt className="w-3 h-3" /> 1. Silhouette &amp; Fit Specs</p><p className="text-zinc-200">{bp.silhouetteAndFitRecipe || "Tailored monochrome proportions"}</p></div>
                <div className="p-3.5 rounded-2xl bg-black/70 border border-zinc-800"><p className="text-[10px] font-bold text-amber-300 uppercase mb-1 flex items-center gap-1"><Scissors className="w-3 h-3" /> 2. Salon &amp; Barber Order Card</p><p className="text-zinc-200">{bp.barberOrderCard || "Textured layered crop"}</p></div>
                <div className="p-3.5 rounded-2xl bg-black/70 border border-zinc-800"><p className="text-[10px] font-bold text-amber-300 uppercase mb-1 flex items-center gap-1"><Sparkles className="w-3 h-3" /> 3. Grooming, Brows &amp; Metal</p><p className="text-zinc-200">{bp.makeupAndGroomingGuide || "925 Silver &amp; clean brow arch"}</p></div>
                <div className="p-3.5 rounded-2xl bg-red-950/25 border border-red-500/35"><p className="text-[10px] font-bold text-red-400 uppercase mb-1 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> 4. Strict Avoid List (Never Buy)</p><p className="text-zinc-200">{bp.strictAvoidList || "Oversized drop-shoulders, warm beige tones"}</p></div>
                <div className="p-3.5 rounded-2xl bg-black/70 border border-zinc-800"><p className="text-[10px] font-bold text-amber-300 uppercase mb-1 flex items-center gap-1"><Calendar className="w-3 h-3" /> 5. 7-Day Glow Up Action Plan</p><p className="text-zinc-200">{bp.sevenDayGlowUp || "Day 1-2: Brows | Day 3-4: Hair | Day 5-7: Fit upgrade"}</p></div>
                <div className="p-3.5 rounded-2xl bg-black/70 border border-zinc-800"><p className="text-[10px] font-bold text-amber-300 uppercase mb-1">6. Target Muse Bridge</p><p className="text-zinc-200">{bp.targetMuseBridge || "Refined silhouette alignment"}</p></div>
              </div>
              {!unlocked && (
                <a href={STRIPE} className="block text-center w-full py-4 rounded-2xl bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 text-black font-black text-xs tracking-[0.18em] uppercase shadow-[0_0_25px_rgba(251,191,36,0.35)]">
                  Unlock Full Dossier &amp; 5 Scans ($4.99)
                </a>
              )}
            </div>

            <button onClick={() => setStep("input")} className="w-full py-2 text-xs text-zinc-500 hover:text-amber-300 underline">Scan Another Portrait</button>
          </div>
        )}

        {modal && (
            <div className="bg-zinc-950 border border-amber-500/40 rounded-3xl p-6 max-w-sm w-full space-y-4">
              <div className="text-center space-y-1">
                <Crown className="w-7 h-7 text-amber-400 mx-auto" />
                <h3 className="text-sm font-extrabold tracking-[0.2em] uppercase text-amber-100">VIP Access Required</h3>
                <p className="text-xs text-zinc-400">Unlock your 6-point dossier + 5 bonus scans</p>
              </div>
              {!shared && <button onClick={() => { setScans(scans + 1); setShared(true); localStorage.setItem("fc_s", String(scans + 1)); localStorage.setItem("fc_sh", "1"); setModal(false); }} className="w-full py-3 rounded-xl border border-zinc-700 bg-zinc-900 text-xs font-bold uppercase flex items-center justify-center gap-2"><Share2 className="w-4 h-4 text-amber-400" /> Share (+1 Free Scan)</button>}
              <a href={STRIPE} className="block text-center w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 text-black text-xs font-extrabold tracking-wider uppercase">Unlock VIP Dossier ($4.99)</a>
              <button onClick={() => setModal(false)} className="text-xs text-zinc-500 block mx-auto">Close</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
