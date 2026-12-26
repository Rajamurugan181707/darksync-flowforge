"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ArrowLeft, ArrowUpRight, Flame, Layers, Radio } from "lucide-react";
import type { DarkStore } from "@/lib/types";
import { ScrambleText } from "./ScrambleText";

interface PodCarousel3DProps {
  darkStores: DarkStore[];
  selectedStoreId: string;
  onSelectStore: (id: string) => void;
  onSimulateSpike: (storeId: string) => void;
  onOpenTwin: () => void;
}

type PodFilter = "ALL" | "CRITICAL" | "OPTIMAL";

/**
 * Active Theory /work-Inspired Scroll-Driven 3D Horizontal Carousel:
 * - Vertical scroll scrubs a right-to-left 3D tilted frosted-glass card track
 * - Velocity-coupled RGB chromatic aberration + 3D perspective yaw during fast scroll
 * - Floating Active Theory ChatDOM filter rail (hover slide + white glow)
 * - Clicking any card opens the Active Theory Case Study Room (chamfered glowing screen in dark chamber)
 */
export function PodCarousel3D({
  darkStores,
  selectedStoreId,
  onSelectStore,
  onSimulateSpike,
  onOpenTwin,
}: PodCarousel3DProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<PodFilter>("ALL");
  const [inspectedPod, setInspectedPod] = useState<DarkStore | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.5,
  });

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVel = useSpring(scrollVelocity, { stiffness: 240, damping: 32 });

  // Horizontal right-to-left scrub across the 6 Bengaluru Pods
  const x = useTransform(smoothProgress, [0, 1], ["4%", "-56%"]);
  // Velocity-coupled 3D yaw & RGB chromatic ghosting
  const cardRotateY = useTransform(smoothVel, [-2400, 0, 2400], [11, 0, -11]);
  const cardSkewX = useTransform(smoothVel, [-2400, 0, 2400], [-3.2, 0, 3.2]);
  const rgbGhost = useTransform(smoothVel, [-2400, 0, 2400], [-5, 0, 5]);
  const titleShadow = useTransform(rgbGhost, (v) =>
    Math.abs(v) > 0.4
      ? `${v.toFixed(1)}px 0 0 rgba(34,211,238,0.75), ${(-v).toFixed(1)}px 0 0 rgba(210,255,0,0.75)`
      : "0 0 0 transparent"
  );

  // Close case study modal on Escape
  useEffect(() => {
    if (!inspectedPod) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectedPod(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectedPod]);

  const filteredStores = darkStores.filter((s) => {
    if (filter === "ALL") return true;
    return s.status === filter;
  });

  return (
    <>
      <section ref={trackRef} className="relative md:h-[215vh]">
        <div className="md:sticky md:top-20 md:flex md:h-[calc(100vh-5.5rem)] md:flex-col md:justify-between md:overflow-hidden py-4">
          {/* Header Row */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#d2ff00]">
                Act 03 · /WORK 3D HORIZONTAL POD CAROUSEL
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Live Micro-Fulfillment{" "}
                <span className="font-editorial font-normal italic text-[#d2ff00]">Nodes</span>
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500 lg:inline">
                SCROLL TO SCRUB 3D CAROUSEL · CLICK ANY POD FOR CASE ROOM
              </span>
              <button
                type="button"
                onClick={onOpenTwin}
                className="t-btn-press inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono-tech text-xs font-semibold text-white hover:border-[#d2ff00] hover:text-[#d2ff00]"
              >
                <ScrambleText text="3D FULLSCREEN" /> <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Scroll-Driven 3D Horizontal Card Rail */}
          <div className="relative my-6 overflow-x-auto md:overflow-visible [perspective:1400px] pb-4 md:pb-0">
            <motion.div
              style={{ x }}
              className="flex w-max gap-5 will-change-transform md:gap-7"
            >
              {filteredStores.map((store, idx) => {
                const isSelected = selectedStoreId === store.id;
                const isCritical = store.status === "CRITICAL";
                return (
                  <motion.article
                    key={store.id}
                    style={{
                      rotateY: cardRotateY,
                      skewX: cardSkewX,
                      transformStyle: "preserve-3d",
                    }}
                    whileHover={{
                      scale: 1.03,
                      y: -6,
                      transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
                    }}
                    onClick={() => {
                      onSelectStore(store.id);
                      setInspectedPod(store);
                    }}
                    className={`group relative flex h-[340px] w-[300px] shrink-0 cursor-pointer flex-col justify-between overflow-hidden rounded-[1.75rem] border p-6 backdrop-blur-xl transition-colors sm:w-[350px] ${
                      isSelected
                        ? "border-[#d2ff00]/80 bg-[#14151a]/88 shadow-[0_0_40px_rgba(210,255,0,0.14)]"
                        : "border-white/12 bg-[#111216]/78 hover:border-cyan-400/60"
                    }`}
                  >
                    {/* Frosted refractive glass sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background: isCritical
                          ? "radial-gradient(circle at 82% 16%, rgba(255, 59, 48, 0.22), transparent 55%), linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 45%)"
                          : "radial-gradient(circle at 82% 16%, rgba(34, 211, 238, 0.2), transparent 55%), linear-gradient(135deg, rgba(210,255,0,0.07) 0%, transparent 45%)",
                      }}
                    />

                    {/* Card Top Metadata */}
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">
                        0{idx + 1} · {store.code}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold ${
                          isCritical
                            ? "bg-red-500/20 text-red-400"
                            : store.status === "WARNING"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-[#d2ff00]/20 text-[#d2ff00]"
                        }`}
                      >
                        {store.status}
                      </span>
                    </div>

                    {/* Center Monumental Card Title with Velocity RGB Split */}
                    <div className="relative z-10 my-auto">
                      <p className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-cyan-300/80">
                        {store.zone}
                      </p>
                      <motion.h3
                        style={{ textShadow: titleShadow }}
                        className="mt-1.5 font-display text-2xl font-bold leading-tight text-white transition-colors group-hover:text-[#d2ff00]"
                      >
                        {store.name}
                      </motion.h3>
                      <p className="mt-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-400 opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100">
                        &rarr; OPEN TELEMETRY CASE ROOM
                      </p>
                    </div>

                    {/* Bottom 3-Column Live Metrics */}
                    <div className="relative z-10 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center">
                      <div>
                        <p className="font-mono-tech text-[9px] text-zinc-500">GHOST</p>
                        <p className="font-mono-tech text-sm font-bold tabular-nums text-white">
                          {store.ghostRiskScore}%
                        </p>
                      </div>
                      <div>
                        <p className="font-mono-tech text-[9px] text-zinc-500">CBM</p>
                        <p className="font-mono-tech text-sm font-bold tabular-nums text-[#d2ff00]">
                          {store.rackUtilizationPct}%
                        </p>
                      </div>
                      <div>
                        <p className="font-mono-tech text-[9px] text-zinc-500">FILL</p>
                        <p className="font-mono-tech text-sm font-bold tabular-nums text-zinc-200">
                          {store.fillRatePct}%
                        </p>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </div>

          {/* Active Theory ChatDOM Floating Filter Bar (Bottom-Left) + Scrub Progress (Bottom-Right) */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-4 font-mono-tech text-[11px] uppercase tracking-[0.2em]">
              <span className="text-zinc-500">WHAT ARE YOU LOOKING FOR?</span>
              {(["ALL", "CRITICAL", "OPTIMAL"] as PodFilter[]).map((f) => {
                const active = filter === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`transition-all duration-200 ${
                      active
                        ? "translate-x-1.5 text-[#d2ff00] drop-shadow-[0_0_8px_rgba(210,255,0,0.75)]"
                        : "text-zinc-400 hover:translate-x-1.5 hover:text-white hover:drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]"
                    }`}
                  >
                    &rarr; {f} ({f === "ALL" ? darkStores.length : darkStores.filter((s) => s.status === f).length})
                  </button>
                );
              })}
            </div>

            {/* Horizontal Scrub Progress Bar */}
            <div className="hidden items-center gap-3 sm:flex">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                CAROUSEL TRACK
              </span>
              <div className="h-1 w-32 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  style={{ scaleX: smoothProgress }}
                  className="h-full origin-left bg-gradient-to-r from-cyan-400 to-[#d2ff00]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Theory Case Study Room Modal (Portaled to document.body to escape transformed ancestors) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {inspectedPod && (
          <motion.div
            key="pod-case-room"
            initial={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 1.04, filter: "blur(10px)" }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setInspectedPod(null)}
            className="fixed inset-0 z-[80] flex flex-col justify-between overflow-hidden bg-[#060709]/92 p-5 backdrop-blur-2xl sm:p-10"
          >
            {/* Corrugated Metallic Chamber Wall Texture */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 2px, transparent 2px, transparent 24px)",
              }}
            />

            {/* Top Center Prompt (Active Theory SCROLL TO CLOSE equivalent) */}
            <div className="relative z-10 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.26em] text-zinc-400">
              <span>CASE ROOM // {inspectedPod.code}</span>
              <span className="hidden text-[#d2ff00] sm:inline">CLICK BACKDROP OR ESC TO EXIT</span>
              <button
                type="button"
                onClick={() => setInspectedPod(null)}
                className="inline-flex items-center gap-1.5 text-white hover:text-[#d2ff00]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <ScrambleText text="CLOSE" />
              </button>
            </div>

            {/* Chamfered-Corner Glowing Telemetry Screen */}
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.08, duration: 0.36 }}
              className="relative z-10 mx-auto my-auto w-full max-w-3xl"
            >
              <div
                style={{
                  clipPath:
                    "polygon(22px 0%, 100% 0%, 100% calc(100% - 22px), calc(100% - 22px) 100%, 0% 100%, 0% 22px)",
                }}
                className="relative overflow-hidden border border-[#d2ff00]/40 bg-[#0d0f14] p-6 shadow-[0_0_90px_rgba(210,255,0,0.16)] sm:p-9"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                      <Radio className="h-3.5 w-3.5 animate-pulse" />
                      <span>
                        {inspectedPod.code} · {inspectedPod.zone}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
                      {inspectedPod.name}
                    </h3>
                  </div>
                  <span
                    className={`rounded-full px-3.5 py-1 font-mono-tech text-xs font-bold ${
                      inspectedPod.status === "CRITICAL"
                        ? "bg-red-500/20 text-red-400"
                        : "bg-[#d2ff00]/20 text-[#d2ff00]"
                    }`}
                  >
                    {inspectedPod.status}
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-black/50 p-4">
                    <p className="font-mono-tech text-[10px] uppercase text-zinc-400">
                      Bayesian Ghost Risk
                    </p>
                    <p className="mt-1 font-mono-tech text-3xl font-bold text-red-400 tabular-nums">
                      {inspectedPod.ghostRiskScore}%
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/50 p-4">
                    <p className="font-mono-tech text-[10px] uppercase text-zinc-400">
                      Rack CBM Utilization
                    </p>
                    <p className="mt-1 font-mono-tech text-3xl font-bold text-[#d2ff00] tabular-nums">
                      {inspectedPod.rackUtilizationPct}%
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/50 p-4">
                    <p className="font-mono-tech text-[10px] uppercase text-zinc-400">
                      True Shelf Fill Rate
                    </p>
                    <p className="mt-1 font-mono-tech text-3xl font-bold text-cyan-300 tabular-nums">
                      {inspectedPod.fillRatePct}%
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      onSimulateSpike(inspectedPod.id);
                      setInspectedPod(null);
                    }}
                    className="t-btn-press inline-flex items-center gap-2 rounded-full bg-[#d2ff00] px-5 py-2.5 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#111111]"
                  >
                    <Flame className="h-4 w-4" />
                    Simulate Ghost Spike
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInspectedPod(null);
                      onOpenTwin();
                    }}
                    className="t-btn-press inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-white hover:border-[#d2ff00] hover:text-[#d2ff00]"
                  >
                    <Layers className="h-4 w-4" />
                    Inspect in 3D Hub Twin
                  </button>
                </div>
              </div>

              {/* Simulated warm floor reflection glow under the chamfered screen */}
              <div
                aria-hidden="true"
                className="mx-auto mt-3 h-6 w-3/4 rounded-full bg-[#d2ff00]/20 blur-2xl"
              />
            </motion.div>

            {/* Bottom-Left Active Theory ChatDOM Case Metadata */}
            <div className="relative z-10 flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.2em] text-zinc-400">
              <span>2026 / BENGALURU GRID / MICRO-FULFILLMENT</span>
              <button
                type="button"
                onClick={() => setInspectedPod(null)}
                className="text-white hover:text-[#d2ff00]"
              >
                &larr; BACK TO CAROUSEL
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body
        )}
    </>
  );
}
