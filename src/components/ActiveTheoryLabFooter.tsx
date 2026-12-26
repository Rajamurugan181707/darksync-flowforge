"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowUp, ArrowUpRight, Globe, Sparkles } from "lucide-react";
import { DarkSyncLogo } from "./DarkSyncLogo";
import { ScrambleText } from "./ScrambleText";

interface ActiveTheoryLabFooterProps {
  onOpenContact: () => void;
  onOpenSecurity: () => void;
  onLoopToTop: () => void;
}

/**
 * Active Theory Section 6: Underwater // THE LAB -> Hexagonal Wall Banner
 * + Seamless Loop Closing Footer mirroring Section 1's emblem & figure-8 aesthetic.
 */
export function ActiveTheoryLabHeader({
  onOpenSecurity,
}: {
  onOpenSecurity: () => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-cyan-400/20 bg-[#090c12]/80 p-6 backdrop-blur-xl sm:p-8">
      {/* Spherical-bulge hexagonal metallic tile CSS pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, rgba(34,211,238,0.22), transparent 62%), repeating-linear-gradient(60deg, rgba(210,255,0,0.08) 0 1px, transparent 1px 28px), repeating-linear-gradient(-60deg, rgba(34,211,238,0.08) 0 1px, transparent 1px 28px)",
        }}
      />

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.26em] text-cyan-300">
            <Sparkles className="h-3.5 w-3.5 text-[#d2ff00]" />
            <span>{"// THE LAB -> PROTOTYPES TO PRODUCTION"}</span>
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
            Pit-Wall AI{" "}
            <span className="font-editorial font-normal italic text-[#d2ff00]">Copilot</span>
          </h2>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-zinc-400 sm:text-sm">
            Our home for quick-commerce intelligence—Gemini 2.5 Flash grounded on live Bayesian
            ghost telemetry, guarded by OWASP LLM Top 10 firewalls.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSecurity}
          className="t-btn-press inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-black/50 px-4 py-2 font-mono-tech text-xs font-semibold text-cyan-200 hover:border-[#d2ff00] hover:text-[#d2ff00]"
        >
          <ScrambleText text="POSTGRESQL & OWASP AUDIT" />
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function ActiveTheoryLoopFooter({
  onOpenContact,
  onOpenSecurity,
  onLoopToTop,
}: ActiveTheoryLabFooterProps) {
  return (
    <footer className="relative mt-20 overflow-hidden rounded-[2.25rem] border border-white/12 bg-[#08090d]/85 p-8 text-[#f4f4ee] backdrop-blur-xl sm:p-12">
      {/* Ambient emerald/cyan + acid-lime loop halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 0%, rgba(210, 255, 0, 0.11), transparent 55%), radial-gradient(circle at 85% 100%, rgba(34, 211, 238, 0.12), transparent 50%)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Mirrored Emblem Loop Indicator */}
        <motion.button
          type="button"
          onClick={onLoopToTop}
          whileHover={{ scale: 1.06, rotate: 180 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          aria-label="Return to top of experience"
          className="flex h-16 w-16 items-center justify-center rounded-full border border-[#d2ff00]/45 bg-black/60 shadow-[0_0_36px_rgba(210,255,0,0.2)]"
        >
          <DarkSyncLogo size={36} className="rounded-[10px]" />
        </motion.button>

        <span className="mt-5 font-mono-tech text-[10px] uppercase tracking-[0.3em] text-cyan-300">
          SEAMLESS TELEMETRY LOOP // END OF TRANSMISSION
        </span>

        <h3 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
          READY FOR{" "}
          <span className="font-editorial font-normal italic text-[#d2ff00]">
            ZERO GHOST STOCK?
          </span>
        </h3>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenContact}
            className="t-btn-press inline-flex items-center gap-2 rounded-full bg-[#d2ff00] px-6 py-3 font-mono-tech text-xs font-bold uppercase tracking-widest text-[#111111]"
          >
            <Globe className="h-4 w-4" />
            <ScrambleText text="OPEN SYSTEM CONTACT" />
          </button>

          <button
            type="button"
            onClick={onLoopToTop}
            className="t-btn-press inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-5 py-3 font-mono-tech text-xs font-semibold uppercase tracking-widest text-white hover:border-[#d2ff00] hover:text-[#d2ff00]"
          >
            <ScrambleText text="LOOP TO SURFACE" />
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-10 flex w-full flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-zinc-500">
          <span>DARKSYNC 05 · HARMONIA27 FLOWFORGE</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenSecurity}
              className="hover:text-[#d2ff00] transition-colors"
            >
              OWASP AUDIT
            </button>
            <button
              type="button"
              onClick={onOpenContact}
              className="hover:text-[#d2ff00] transition-colors"
            >
              BLR &rarr; MUM &rarr; DEL
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
