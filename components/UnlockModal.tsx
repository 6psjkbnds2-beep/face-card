"use client";

import { useEffect } from "react";

export function UnlockModal({
  open,
  reason,
  shareUsed,
  note,
  stripeHref,
  onClose,
  onShare,
}: {
  open: boolean;
  reason: "scans" | "blueprint";
  shareUsed: boolean;
  note: string | null;
  stripeHref: string;
  onClose: () => void;
  onShare: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/75 px-4 py-6 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unlock-title"
      onMouseDown={onClose}
    >
      <div
        className="silver-frame w-full max-w-[420px] p-6"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <p className="text-[10px] tracking-[0.34em] text-white/45">RESERVED</p>
        <h2 id="unlock-title" className="font-display mt-3 text-4xl leading-none">
          {reason === "scans" ? "Another reading is held." : "The blueprint is held."}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-white/70">
          {reason === "scans"
            ? "The complimentary reading has been used. Share the card once, or take the pass."
            : "Cut, grooming, and the Buy or Pass scanner stay with the pass. The photograph is already gone."}
        </p>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={onShare}
            disabled={shareUsed}
            className="w-full border border-white/30 px-4 py-3.5 text-left text-[11px] tracking-[0.14em] uppercase disabled:cursor-not-allowed disabled:border-white/10 disabled:text-white/35"
          >
            {shareUsed ? "Share bonus already claimed" : "Share Your Face Card to Unlock +1 Free Scan"}
            <span className="mt-1 block text-[10px] tracking-[0.18em] text-white/45 normal-case">
              Once per guest
            </span>
          </button>
          <a
            href={stripeHref}
            target="_blank"
            rel="noreferrer"
            className="block w-full bg-white px-4 py-3.5 text-center text-[11px] tracking-[0.12em] text-[#09090B] uppercase"
          >
            Unlock Full Blueprint + 5 Scans + Buy/Pass Tool ($4.99)
          </a>
        </div>
        {note ? <p className="mt-4 text-xs leading-relaxed text-white/70">{note}</p> : null}
        <p className="mt-4 text-[10px] leading-relaxed tracking-wide text-white/40">
          The payment link is a placeholder. Demo Unlock, in the corner of the screen, grants the pass in this browser.
        </p>
        <button type="button" onClick={onClose} className="mt-5 text-[10px] tracking-[0.28em] text-white/50 uppercase">
          Close
        </button>
      </div>
    </div>
  );
}
