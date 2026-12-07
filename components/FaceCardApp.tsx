"use client";
import React, { useState, useEffect } from "react";
import { ShieldCheck, Lock, Share2, Users, Upload, ArrowRight, Crown } from "lucide-react";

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

  const r = resData || {}; const bp = r.lockedStylistBlueprint || {};

  return (
    <div className="min-h-screen bg-[#050507] text-white font-sans pb-16">
      <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2 text-center text-[11px] text-zinc-300 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" /><span>100% Private: Photos are analyzed in-memory and deleted immediately.</span>
      </div>
      <header className="max-w-md mx-auto px-5 pt-6 pb-4 flex items-center justify-between">
        <div><h1 className="text-xl font-bold tracking-[0.25em]">FACE CARD</h1><p className="text-[10px] tracking-[0.15em] text-zinc-400">AI STYLE, COLOR & PROPORTION</p></div>
        <span className="border border-zinc-700 bg-zinc-900 px-2.5 py-1 rounded-full text-[11px]">{unlocked ? "VIP UNLIMITED" : scans + " Free Scan Left"}</span>
      </header>
      <main className="max-w-md mx-auto px-5">
        {step === "input" && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl border border-amber-500/40 bg-gradient-to-b from-zinc-900 to-zinc-950 shadow-[0_0_40px_rgba(212,175,55,0.15)] space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Step 01 • Proportions & Target</p>
              <div className="grid grid-cols-3 gap-2">
                {["Male", "Female", "Non-binary"].map((g) => (<button key={g} onClick={() => setGender(g)} className={"py-2 text-xs rounded-lg border " + (gender === g ? "bg-white text-black font-bold" : "bg-zinc-900 text-zinc-400 border-zinc-800")}>{g}</button>))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="Height (cm)" className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm" />
                <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="Weight (kg)" className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm" />
              </div>
              <select value={vibe} onChange={(e) => setVibe(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm"><option>Parisian Mode</option><option>Minimal Luxury</option><option>Old Money</option><option>K-Pop Idol</option><option>Clean Aesthetic</option><option>Streetwear</option><option>Y2K / Cyber</option></select>
              <input type="text" placeholder="Target Muse (e.g. Timothée Chalamet, Jennie)" value={targetMuse} onChange={(e) => setTargetMuse(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="p-5 rounded-2xl border border-amber-500/40 bg-gradient-to-b from-zinc-900 to-zinc-950 space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Step 02 • Face / Outfit Photo</p>
              <label className="flex flex-col items-center justify-center border border-dashed border-zinc-700 rounded-xl p-6 cursor-pointer bg-zinc-900/40">
                {img ? <img src={img} alt="Preview" className="h-36 object-cover rounded-lg" /> : <><Upload className="w-6 h-6 text-zinc-400 mb-1" /><span className="text-xs text-zinc-300">Tap to Upload Photo (Deleted Immediately)</span></>}
                <input type="file" accept="image/*" onChange={onFile} className="hidden" />
              </label>
            </div>
            <button onClick={analyze} className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 text-black font-extrabold text-sm shadow-[0_0_25px_rgba(251,191,36,0.45)] tracking-[0.15em] uppercase flex items-center justify-center gap-2">Issue My Face Card <ArrowRight className="w-4 h-4" /></button>
          </div>
        )}
        {step === "analyzing" && (<div className="py-24 text-center space-y-3"><div className="w-10 h-10 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /><p className="text-xs tracking-[0.2em] uppercase text-zinc-300">AI Vision Analyzing...</p></div>)}
        {step === "result" && (
          <div className="space-y-4">
            <div className="rounded-3xl p-6 bg-gradient-to-br from-zinc-900 via-[#09090B] to-black border border-amber-400/70 shadow-[0_10px_45px_rgba(212,175,55,0.3)] space-y-4">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-3"><div><p className="text-[10px] text-zinc-400">MEMBER STATUS</p><p className="text-sm font-bold tracking-[0.15em]">{r.cardStatus || "NEVER DECLINES"}</p></div><Crown className="w-6 h-6 text-zinc-300" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-[10px] text-zinc-400">CURRENT SCORE</p><p className="text-4xl font-extrabold">{r.currentScore || 86}<span className="text-sm text-zinc-500">/100</span></p></div>
                <div className="border-l border-zinc-800 pl-4"><p className="text-[10px] text-zinc-400">POTENTIAL</p><p className="text-4xl font-extrabold text-zinc-300">{r.potentialScore || 95}</p></div>
              </div>
              {r.aiVerdict && <div className="bg-amber-500/10 border border-amber-400/35 rounded-xl p-3 text-xs text-amber-100 italic">"{r.aiVerdict}"</div>}<div className="space-y-1.5 pt-2 border-t border-zinc-800 text-xs">
                <div className="flex justify-between"><span className="text-zinc-400">PERSONAL COLOR</span><span className="font-semibold">{r.personalColor?.season || "Cool Winter"} • {r.personalColor?.bestMetal || "Silver"}</span></div>
                <div className="flex justify-between"><span className="text-zinc-400">NATURAL MUSE</span><span className="font-semibold">{r.naturalStyleMuse?.name || "Icon"} ({r.naturalStyleMuse?.match || 88}%)</span></div>
                {r.targetMuseMatch && <div className="flex justify-between"><span className="text-zinc-400">TARGET MATCH</span><span className="font-semibold text-emerald-400">{r.targetMuseMatch.match}%</span></div>}
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3"><p className="text-[10px] text-zinc-400">BEST STYLE ARCHETYPE</p><p className="text-sm font-bold">{r.styleArchetype || "SHARP PARISIAN MODE"}</p><p className="text-[11px] text-zinc-400">{(r.iconicHouses || ["Saint Laurent", "Celine"]).join(" • ")}</p></div>
            </div>
            <button onClick={() => { navigator.clipboard?.writeText(window.location.origin + "/?ref=" + (r.currentScore || 86)); setCopied(true); }} className="w-full py-3 rounded-xl border border-zinc-700 bg-zinc-900 text-xs font-bold uppercase flex items-center justify-center gap-2"><Users className="w-4 h-4" /> {copied ? "Link Copied!" : "Challenge a Friend"}</button>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3">
              <div className="flex justify-between items-center"><p className="text-xs font-bold uppercase">Full Stylist Blueprint</p>{!unlocked && <Lock className="w-4 h-4 text-zinc-400" />}</div>
              <div className={"space-y-2 text-xs " + (!unlocked ? "blur-sm select-none opacity-60" : "")}>
                <p><strong>1. Fit Specs:</strong> {bp.silhouetteAndFitRecipe || "Tailored monochrome proportions"}</p>
                <p><strong>2. Salon Card:</strong> {bp.barberOrderCard || "Textured French crop"}</p>
                <p><strong>3. Color & Grooming:</strong> {bp.makeupAndGroomingGuide || "925 Silver & clean brow arch"}</p>
                <p><strong>4. Never Buy (NG):</strong> {bp.strictAvoidList || "Oversized drop-shoulders"}</p><p><strong>5. 7-Day Glow Up:</strong> {bp.sevenDayGlowUp || "Day 1-2: Brows | Day 3-4: Hair | Day 5-7: Fit"}</p><p><strong>6. Target Bridge:</strong> {bp.targetMuseBridge || "Refined silhouette alignment"}</p>
              </div>
              {!unlocked && <a href={STRIPE} className="block text-center w-full py-3 rounded-xl bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500 text-black font-extrabold text-xs shadow-[0_0_20px_rgba(251,191,36,0.35)] uppercase">Unlock Now ($4.99)</a>}
            </div>
            <button onClick={() => setStep("input")} className="w-full py-2 text-xs text-zinc-400 underline">Scan Another Photo</button>
          </div>
        )}
        {modal && (
          <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-5 z-50">
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full space-y-3">
              <h3 className="text-sm font-bold uppercase">Unlock More Scans & Blueprint</h3>
              {!shared && <button onClick={() => { setScans(scans + 1); setShared(true); localStorage.setItem("fc_s", String(scans + 1)); localStorage.setItem("fc_sh", "1"); setModal(false); }} className="w-full py-3 rounded-xl border border-zinc-700 bg-zinc-900 text-xs font-bold uppercase flex items-center justify-center gap-2"><Share2 className="w-4 h-4" /> Share (+1 Free Scan)</button>}
              <a href={STRIPE} className="block text-center w-full py-3 rounded-xl bg-white text-black text-xs font-bold uppercase">Unlock Full Blueprint ($4.99)</a>
              <button onClick={() => setModal(false)} className="text-xs text-zinc-500 block mx-auto">Close</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
