"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Sparkles, Cpu, Layers, Radio } from "lucide-react";

interface FlowForgeIdea {
  id: string;
  name: string;
  tag: string;
  summary: string;
  impact: string;
  algoDepth: string;
  status: "LIVE BUILD" | "BLUEPRINT";
}

const FLOWFORGE_IDEAS: FlowForgeIdea[] = [
  {
    id: "01",
    name: "DockSwap",
    tag: "YARD TELEMETRY",
    summary:
      "Auto-swaps warehouse dock slots via live ETA drift to slash 6–24 hr truck detention.",
    impact: "-68% Dock Detention",
    algoDepth: "Real-time bipartite slot re-matching + rolling-horizon ETA drift",
    status: "BLUEPRINT",
  },
  {
    id: "02",
    name: "FreightLens",
    tag: "BILLING AUDIT AI",
    summary:
      "AI invoice auditor catching 2–5% freight overcharges, diesel & lane-tariff billing leaks.",
    impact: "2–5% Freight Recovery",
    algoDepth: "Contractual rate-card parser + lane-tariff anomaly scoring",
    status: "BLUEPRINT",
  },
  {
    id: "03",
    name: "RTOShield",
    tag: "COD RISK ENGINE",
    summary:
      "Vernacular Indian address AI + pre-dispatch COD risk scorer cutting 28–40% RTO loss.",
    impact: "-34% RTO Loss",
    algoDepth: "Multilingual phonetic address normalizer + pre-dispatch risk classifier",
    status: "BLUEPRINT",
  },
  {
    id: "04",
    name: "EWayPilot",
    tag: "GST COMPLIANCE",
    summary:
      "Auto-handles mid-transit E-Way Bill Part-B updates & expiry alerts before GST detention.",
    impact: "Zero GST Penalties",
    algoDepth: "Automated Part-B vehicle-swap state machine + geofenced expiry cliffs",
    status: "BLUEPRINT",
  },
  {
    id: "05",
    name: "DarkSync",
    tag: "QUICK-COMMERCE OS",
    summary:
      "Eliminates quick-commerce ghost inventory & optimizes mother-hub to dark-store replenishment.",
    impact: "-91% Ghost Stockouts",
    algoDepth:
      "Bayesian ghost estimator · CBM Mother-Hub VRP · Peer IDST · FEFO Shield · Gemini Copilot",
    status: "LIVE BUILD",
  },
  {
    id: "06",
    name: "BackhaulNet",
    tag: "EMPTY-MILE MATCH",
    summary:
      "Privacy-preserving empty-mile matchmaker pairing return trucks across competing shippers.",
    impact: "+41% Backhaul Utilization",
    algoDepth: "Zero-knowledge corridor matching + dynamic return-leg pricing",
    status: "BLUEPRINT",
  },
  {
    id: "07",
    name: "DemurrageGuard",
    tag: "PORT LIABILITY",
    summary:
      "Tracks port container free-time cliffs & cross-checks geofence logs to prove liability.",
    impact: "100% Dispute Evidence",
    algoDepth: "Container free-time countdown engine + immutable geofence audit trail",
    status: "BLUEPRINT",
  },
  {
    id: "08",
    name: "LedgerLens",
    tag: "VERNACULAR ERP",
    summary:
      "Turns handwritten LRs & Tamil/Hindi/English voice notes into clean MSME warehouse ERP data.",
    impact: "10× Faster LR Intake",
    algoDepth: "Multimodal OCR + Tamil/Hindi/English speech-to-schema extraction",
    status: "BLUEPRINT",
  },
  {
    id: "09",
    name: "RippleGraph",
    tag: "MULTI-TIER RISK",
    summary:
      "Multi-tier supplier risk graph exposing hidden single-point-of-failure factory overlaps.",
    impact: "Tier-3 SPOF Detection",
    algoDepth: "Directed supply-graph centrality + cascading disruption propagation",
    status: "BLUEPRINT",
  },
  {
    id: "10",
    name: "CryoSim",
    tag: "COLD-CHAIN VRP",
    summary:
      "Sensor-free cold-chain VRP using live heatwave + traffic APIs to reroute before spoilage.",
    impact: "-52% Thermal Spoilage",
    algoDepth: "Physics-informed thermal decay curve + live weather-traffic rerouting",
    status: "BLUEPRINT",
  },
];

interface FlowForgeIdeasSectionProps {
  onLaunchTwin: () => void;
  onLaunchInnovations: () => void;
}

export default function FlowForgeIdeasSection({
  onLaunchTwin,
  onLaunchInnovations,
}: FlowForgeIdeasSectionProps) {
  const [activeId, setActiveId] = useState<string>("05");
  const [filterMode, setFilterMode] = useState<"ALL" | "LIVE">("ALL");

  const visibleIdeas =
    filterMode === "LIVE"
      ? FLOWFORGE_IDEAS.filter((idea) => idea.status === "LIVE BUILD")
      : FLOWFORGE_IDEAS;

  return (
    <section className="relative rounded-[2rem] border border-white/10 bg-[#111111]/88 backdrop-blur-xl p-6 sm:p-10 shadow-2xl overflow-hidden">
      {/* Subtle Acid-Lime Top Accent Line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#D2FF00]/60 to-transparent" />

      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D2FF00]/35 bg-[#D2FF00]/10 px-3 py-1 mb-4">
            <Radio className="w-3.5 h-3.5 text-[#D2FF00]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D2FF00]">
              HARMONIA27 · TRACK 04: FLOWFORGE · 100% PURE SOFTWARE
            </span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.02]">
            10 Sure-Shot{" "}
            <span className="font-serif-editorial italic font-normal text-[#D2FF00]">
              Winning Ideas
            </span>
          </h2>
          <p className="mt-3 text-sm text-white/60 max-w-2xl">
            Zero Hardware · Validated Real-World Logistics Pain Points · Built for{" "}
            <span className="text-white/90 font-medium">IEEE-CIS &amp; iDataMind</span>.{" "}
            <span className="text-[#D2FF00]">System 05 — DarkSync</span> is live and interactive across this workspace.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 self-start lg:self-end">
          <button
            type="button"
            onClick={() => setFilterMode("ALL")}
            className={`px-3.5 py-2 rounded-full font-mono text-[11px] uppercase tracking-[0.16em] transition cursor-pointer ${
              filterMode === "ALL"
                ? "bg-[#D2FF00] text-[#111111] font-semibold"
                : "bg-white/5 text-white/65 border border-white/10 hover:text-white"
            }`}
          >
            All 10 Ideas
          </button>
          <button
            type="button"
            onClick={() => {
              setFilterMode("LIVE");
              setActiveId("05");
            }}
            className={`px-3.5 py-2 rounded-full font-mono text-[11px] uppercase tracking-[0.16em] transition cursor-pointer ${
              filterMode === "LIVE"
                ? "bg-[#D2FF00] text-[#111111] font-semibold"
                : "bg-white/5 text-white/65 border border-white/10 hover:text-white"
            }`}
          >
            Live: 05 DarkSync
          </button>
        </div>
      </div>

      {/* Active Theory-style Index Rows */}
      <div className="divide-y divide-white/10 mt-2">
        {visibleIdeas.map((idea) => {
          const isLive = idea.status === "LIVE BUILD";
          const isOpen = activeId === idea.id;

          return (
            <div
              key={idea.id}
              onMouseEnter={() => setActiveId(idea.id)}
              onClick={() => setActiveId(isOpen ? "" : idea.id)}
              className={`group relative transition-colors duration-300 cursor-pointer ${
                isLive
                  ? "bg-[#D2FF00]/[0.06] hover:bg-[#D2FF00]/[0.1]"
                  : isOpen
                  ? "bg-white/[0.04]"
                  : "hover:bg-white/[0.025]"
              }`}
            >
              {/* Left live bar */}
              {isLive && (
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#D2FF00]" />
              )}

              <div className="px-3 sm:px-5 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                  <span
                    className={`font-mono text-xs sm:text-sm tracking-[0.2em] shrink-0 ${
                      isLive ? "text-[#D2FF00] font-semibold" : "text-white/40"
                    }`}
                  >
                    {idea.id}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3
                        className={`text-xl sm:text-2xl font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-1 ${
                          isLive ? "text-[#D2FF00]" : "text-white"
                        }`}
                      >
                        {idea.name}
                      </h3>
                      <span
                        className={`font-mono text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 rounded-full border ${
                          isLive
                            ? "border-[#D2FF00]/50 bg-[#D2FF00]/15 text-[#D2FF00]"
                            : "border-white/15 bg-white/5 text-white/55"
                        }`}
                      >
                        {idea.tag}
                      </span>
                      {isLive && (
                        <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 rounded-full bg-[#D2FF00] text-[#111111] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#111111] animate-pulse" />
                          LIVE DEPLOYED
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-white/65 mt-1 leading-relaxed">
                      {idea.summary}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 pl-9 sm:pl-0">
                  <span
                    className={`font-mono text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-lg border ${
                      isLive
                        ? "border-[#D2FF00]/40 bg-[#D2FF00]/10 text-[#D2FF00]"
                        : "border-white/10 bg-white/5 text-white/70"
                    }`}
                  >
                    {idea.impact}
                  </span>
                  <ArrowUpRight
                    className={`w-4 h-4 transition-transform duration-300 ${
                      isOpen
                        ? "rotate-45 text-[#D2FF00]"
                        : "text-white/40 group-hover:text-white"
                    }`}
                  />
                </div>
              </div>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-3 sm:px-5 pb-5 pt-1 pl-9 sm:pl-16 flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-white/5">
                      <div className="flex items-start gap-2.5 text-xs text-white/75">
                        <Cpu className="w-4 h-4 text-[#D2FF00] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 block">
                            Algorithmic Architecture
                          </span>
                          <span>{idea.algoDepth}</span>
                        </div>
                      </div>

                      {isLive ? (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onLaunchTwin();
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#D2FF00] text-[#111111] font-mono text-[11px] font-semibold uppercase tracking-[0.14em] hover:bg-[#e1ff4d] transition cursor-pointer"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            Launch 3D Twin
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onLaunchInnovations();
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D2FF00]/45 bg-[#D2FF00]/10 text-[#D2FF00] font-mono text-[11px] uppercase tracking-[0.14em] hover:bg-[#D2FF00]/20 transition cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            IDST &amp; FEFO Lab
                          </button>
                        </div>
                      ) : (
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40 shrink-0">
                          24-HR HACKATHON READY · PURE SOFTWARE
                        </span>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Footer Strip matching Poster */}
      <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
        <span>100% SOFTWARE · HIGH ALGORITHMIC DEPTH</span>
        <span className="text-[#D2FF00]/80">24-HOUR HACKATHON FEASIBLE · IEEE-CIS &amp; iDataMind</span>
      </div>
    </section>
  );
}
