"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface ActiveTheoryPreloaderProps {
  onComplete?: () => void;
}

const SLASH_COUNT = 36;

/**
 * Active Theory Signature Preloader:
 * Circular radial ASCII/slash-matrix dial with centered numeric counter (/00 -> /64 -> /89 -> 100)
 * over obsidian #050507, dissolving with a diagonal noise-curtain wipe.
 */
export function ActiveTheoryPreloader({ onComplete }: ActiveTheoryPreloaderProps) {
  const [progress, setProgress] = useState<number>(0);
  const [visible, setVisible] = useState<boolean>(true);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(false);
      onComplete?.();
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    const duration = 1150; // Crisp 1.15s cinematic boot

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Smooth expo-out curve with brief authentic Active Theory cadence
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.min(100, Math.round(eased * 100));
      setProgress(pct);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          onComplete?.();
        }, 220);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  const activeSlashes = Math.floor((progress / 100) * SLASH_COUNT);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="at-preloader"
          initial={{ opacity: 1, clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)" }}
          exit={{
            opacity: 0,
            clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 18%)",
            filter: "blur(8px)",
            transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] },
          }}
          onClick={() => {
            setVisible(false);
            onComplete?.();
          }}
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#050507] text-[#f4f4ee] select-none"
          aria-label="Initializing DarkSync WebGL engine"
        >
          {/* Subtle cyan + acid-lime radial ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 50%, rgba(34, 211, 238, 0.11) 0%, rgba(210, 255, 0, 0.05) 26%, rgba(5, 5, 7, 1) 62%)",
            }}
          />

          {/* Radial ASCII / Slash-Matrix Dial */}
          <div className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0"
            >
              {Array.from({ length: SLASH_COUNT }).map((_, i) => {
                const angle = (i / SLASH_COUNT) * 360;
                const isLit = i <= activeSlashes;
                const isLead = i === activeSlashes;
                return (
                  <span
                    key={i}
                    style={{
                      transform: `rotate(${angle}deg) translateY(-96px)`,
                    }}
                    className={`absolute left-1/2 top-1/2 -ml-1.5 -mt-2.5 font-mono-tech text-xs font-bold transition-colors duration-100 ${
                      isLead
                        ? "text-[#d2ff00] drop-shadow-[0_0_10px_#d2ff00]"
                        : isLit
                        ? "text-cyan-300/90 drop-shadow-[0_0_6px_rgba(34,211,238,0.65)]"
                        : "text-zinc-800"
                    }`}
                  >
                    /
                  </span>
                );
              })}
            </motion.div>

            {/* Inner Orbital Ring */}
            <div className="absolute h-36 w-36 rounded-full border border-cyan-400/15" />

            {/* Centered Numeric Counter (/00 -> 100) */}
            <div className="relative z-10 flex flex-col items-center text-center">
              <span className="font-mono-tech text-4xl font-bold tracking-tighter text-white tabular-nums sm:text-5xl">
                {progress < 100 ? (
                  <>
                    <span className="text-cyan-400">/</span>
                    {String(progress).padStart(2, "0")}
                  </>
                ) : (
                  <span className="text-[#d2ff00]">100</span>
                )}
              </span>
              <span className="mt-2 font-mono-tech text-[9px] uppercase tracking-[0.28em] text-zinc-400">
                DARKSYNC // HYDRA-GL
              </span>
            </div>
          </div>

          {/* Bottom-center status strip */}
          <div className="absolute bottom-8 flex flex-col items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.24em] text-zinc-500">
            <span>COMPILING GLSL FLUID &amp; TELEMETRY SHADERS</span>
            <span className="text-[9px] text-zinc-600">CLICK ANYWHERE TO SKIP</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
