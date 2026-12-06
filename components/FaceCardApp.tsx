"use client";
import React, { useState, useEffect } from "react";
import { ShieldCheck, Lock, Share2, Users, Upload, ArrowRight, Crown } from "lucide-react";

const STRIPE = "https://buy." + "https://stripe.com";
  const [step, setStep] = useState<"input" | "analyzing" | "result">("input");
  const [gender, setGender] = useState("Male");
  const [height, setHeight] = useState("175");
  const [weight, setWeight] = useState("62");
  const [vibe, setVibe] = useState("Parisian Mode");
  const [targetMuse, setTargetMuse] = useState("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [scansLeft, setScansLeft] = useState(1);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [sharedBonus, setSharedBonus] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);

  useEffect(() => {
    const s = localStorage.getItem("fc_scans");
    if (s !== null) setScansLeft(Number(s));
    if (localStorage.getItem("fc_unlocked") === "true") setIsUnlocked(true);
    if (localStorage.getItem("fc_shared") === "true") setSharedBonus(true);
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setImageBase64(reader.result as string);
    reader.readAsDataURL(file);
  };

  const runAnalysis = async () => {
    if (!imageBase64) { alert("Please upload a photo first."); return; }
    if (!isUnlocked && scansLeft <= 0) { setShowModal(true); return; }
    setStep("analyzing");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gender, height: Number(height), weight: Number(weight), desiredVibe: vibe, targetMuse, images: [imageBase64] }),
      });
      const data = await res.json();
      setAiResult(data.result || data);
      if (!isUnlocked) {
        const next = Math.max(0, scansLeft - 1);
        setScansLeft(next);
        localStorage.setItem("fc_scans", String(next));
      }
      setImageBase64(null);
      setStep("result");
    } catch {
      alert("Analysis failed. Check API key and restart server.");
      setStep("input");
    }
  };

  const r = aiResult || {};
  const bp = r.lockedStylistBlueprint || {};

  return (
    <div className="min-h-screen bg-[#09090B] text-white font-sans pb-16">
      <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2 text-center text-[11px] text-zinc-300 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>100% Private: Photos are analyzed in-memory and permanently deleted immediately.</span>
      </div>
      <header className="max-w-md mx-auto px-5 pt-6 pb-4 flex items-center justify-between">
        <div><h1 className="text-xl font-bold tracking-[0.25em]">FACE CARD</h1><p className="text-[10px] tracking-[0.15em] text-zinc-400">AI STYLE, COLOR & PROPORTION</p></div>
        <span className="border border-zinc-700 bg-zinc-900 px-2.5 py-1 rounded-full text-[11px]">{isUnlocked ? "VIP UNLIMITED" : scansLeft + " Free Scan Left"}</span>
      </header>
      <main className="max-w-md mx-auto px-5">
        {step === "input" && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-950 space-y-3.5">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Step 01 • Proportions & Target</p>
              <div className="grid grid-cols-3 gap-2">
                {["Male", "Female", "Non-binary"].map((g) => (
                  <button key={g} onClick={() => setGender(g)} className={"py-2 text-xs rounded-lg border " + (gender === g ? "bg-white text-black font-bold" : "bg-zinc-900 text-zinc-400 border-zinc-800")}>{g}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="Height (cm)" className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm" />
                <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="Weight (kg)" className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm" />
              </div>
              <select value={vibe} onChange={(e) => setVibe(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2.5 text-sm">
                <option>Parisian Mode</option><option>Minimal Luxury</option><option>Old Money</option><option>Streetwear</option>
              </select>
              <input type="text" placeholder="Target Muse Icon (e.g. Timothée Chalamet, Jennie)" value={targetMuse} onChange={(e) => setTargetMuse(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-950 space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">Step 02 • Face / Outfit Photo</p>
              <label className="flex flex-col items-center justify-center border border-dashed border-zinc-700 rounded-xl p-6 cursor-pointer bg-zinc-900/40">
                {imageBase64 ? <img src={imageBase64} alt="Preview" className="h-36 object-cover rounded-lg" /> : <><Upload className="w-6 h-6 text-zinc-400 mb-1" /><span className="text-xs text-zinc-300">Tap to Upload Photo (Deleted Immediately)</span></>}
                <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
              </label>
            </div>
            <button onClick={runAnalysis} className="w-full py-4 rounded-xl bg-white text-black font-bold text-sm tracking-[0.15em] uppercase flex items-center justify-center gap-2">Issue My Face Card <ArrowRight className="w-4 h-4" /></button>
          </div>
        )}
        {step === "analyzing" && (
          <div className="py-24 text-center space-y-3"><div className="w-10 h-10 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" /><p className="text-xs tracking-[0.2em] uppercase text-zinc-300">AI Vision Analyzing Proportions & Undertone...</p></div>
        )}
        {step === "result" && (
          <div className="space-y-4">
            <div className="rounded-3xl p-6 bg-gradient-to-br from-zinc-900 via-black to-zinc-950 border border-zinc-700 space-y-4">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-3"><div><p className="text-[10px] text-zinc-400">MEMBER STATUS</p><p className="text-sm font-bold tracking-[0.15em]">{r.cardStatus || "NEVER DECLINES"}</p></div><Crown className="w-6 h-6 text-zinc-300" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-[10px] text-zinc-400">CURRENT SCORE</p><p className="text-4xl font-extrabold">{r.currentScore || 86}<span className="text-sm text-zinc-500">/100</span></p></div>
                <div className="border-l border-zinc-800 pl-4"><p className="text-[10px] text-zinc-400">POTENTIAL</p><p className="text-4xl font-extrabold text-zinc-300">{r.potentialScore || 95}</p></div>
              </div>
              <div className="space-y-1.5 pt-2 border-t border-zinc-800 text-xs">
                <div className="flex justify-between"><span className="text-zinc-400">PERSONAL COLOR</span><span className="font-semibold">{r.personalColor?.season || "Cool Winter"} • {r.personalColor?.bestMetal || "Silver"}</span></div>
                <div className="flex justify-between"><span className="text-zinc-400">NATURAL MUSE</span><span className="font-semibold">{r.naturalStyleMuse?.name || "Icon"} ({r.naturalStyleMuse?.match || 88}%)</span></div>
                {r.targetMuseMatch && <div className="flex justify-between"><span className="text-zinc-400">TARGET MATCH</span><span className="font-semibold text-emerald-400">{r.targetMuseMatch.match}%</span></div>}
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3"><p className="text-[10px] text-zinc-400">BEST STYLE ARCHETYPE</p><p className="text-sm font-bold">{r.styleArchetype || "SHARP PARISIAN MODE"}</p><p className="text-[11px] text-zinc-400">{(r.iconicHouses || ["Saint Laurent", "Celine"]).join(" • ")}</p></div>
            </div>
            <button onClick={() => { navigator.clipboard?.writeText(window.location.origin + "/?ref=" + (r.currentScore || 86)); setCopied(true); }} className="w-full py-3 rounded-xl border border-zinc-700 bg-zinc-900 text-xs font-bold uppercase flex items-center justify-center gap-2"><Users className="w-4 h-4" /> {copied ? "Link Copied!" : "Challenge a Friend (VS Compare)"}</button>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-3">
              <div className="flex justify-between items-center"><p className="text-xs font-bold uppercase">Full Stylist Blueprint</p>{!isUnlocked && <Lock className="w-4 h-4 text-zinc-400" />}</div>
              <div className={"space-y-2 text-xs " + (!isUnlocked ? "blur-sm select-none opacity-60" : "")}>
                <p><strong>1. Fit Specs:</strong> {bp.silhouetteAndFitRecipe || "Tailored monochrome proportions"}</p>
                <p><strong>2. Salon Card:</strong> {bp.barberOrderCard || "Textured French crop"}</p>
                <p><strong>3. Color & Grooming:</strong> {bp.makeupAndGroomingGuide || "925 Silver & clean brow arch"}</p>
                <p><strong>4. Target Bridge:</strong> {bp.targetMuseBridge || "Refined silhouette alignment"}</p>
              </div>
              {!isUnlocked && <button onClick={() => setShowModal(true)} className="w-full py-3 rounded-xl bg-white text-black font-bold text-xs uppercase">Unlock Now ($4.99) or Share</button>}
            </div>
            <button onClick={() => setStep("input")} className="w-full py-2 text-xs text-zinc-400 underline">Scan Another Photo</button>
          </div>
        )}
        {showModal && (
          <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-5 z-50">
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 max-w-sm w-full space-y-3">
              <h3 className="text-sm font-bold uppercase">Unlock More Scans & Blueprint</h3>
              {!sharedBonus && <button onClick={() => { setScansLeft(scansLeft + 1); setSharedBonus(true); localStorage.setItem("fc_scans", String(scansLeft + 1)); localStorage.setItem("fc_shared", "true"); setShowModal(false); }} className="w-full py-3 rounded-xl border border-zinc-700 bg-zinc-900 text-xs font-bold uppercase flex items-center justify-center gap-2"><Share2 className="w-4 h-4" /> Share (+1 Free Scan)</button>}
              <button onClick={() => window.location.href="https://stripe.com"} className="w-full py-3 rounded-xl bg-white text-black text-xs font-bold uppercase">Unlock Full Blueprint ($4.99)</button>
              <button onClick={() => { setIsUnlocked(true); setScansLeft(99); localStorage.setItem("fc_unlocked", "true"); setShowModal(false); }} className="w-full py-1 text-[11px] text-emerald-400 underline">[Dev Test] Demo Unlock All</button>
              <button onClick={() => setShowModal(false)} className="text-xs text-zinc-500 block mx-auto">Close</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
