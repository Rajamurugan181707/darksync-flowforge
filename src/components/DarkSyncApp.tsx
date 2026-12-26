"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Box,
  CheckCircle2,
  Cpu,
  Database,
  Flame,
  Globe,
  KeyRound,
  Layers,
  Lock,
  Radar,
  ShieldCheck,
  Truck,
  Unlock,
} from "lucide-react";
import type { NetworkSnapshot, SecurityAuditEvent } from "@/lib/types";
import { TiltCard } from "./TiltCard";
import { GeminiKeyModal } from "./GeminiKeyModal";
import { GeminiCopilotPanel } from "./GeminiCopilotPanel";
import { SchemaSecurityView } from "./SchemaSecurityView";
import { GapInnovationsView } from "./GapInnovationsView";
import { DarkSyncLogo } from "./DarkSyncLogo";
import { ScrollVelocitySection } from "./ScrollVelocitySection";
import FlowForgeIdeasSection from "./FlowForgeIdeasSection";
import { ActiveTheoryPreloader } from "./ActiveTheoryPreloader";
import { ScrambleText } from "./ScrambleText";
import {
  AudioWaveformPill,
  SpecularCursorTrail,
  SystemContactOverlay,
} from "./ActiveTheoryChrome";
import { PodCarousel3D } from "./PodCarousel3D";
import {
  ActiveTheoryLabHeader,
  ActiveTheoryLoopFooter,
} from "./ActiveTheoryLabFooter";

const Background3DCanvas = dynamic(
  () => import("./Background3DCanvas").then((m) => m.Background3DCanvas),
  { ssr: false }
);

const ActiveTheoryHero = dynamic(
  () => import("./ActiveTheoryHero").then((m) => m.ActiveTheoryHero),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[calc(100vh-64px)] min-h-[620px] w-full items-center justify-center bg-[#0e0e10]">
        <span className="t-shimmer-text font-mono-tech text-xs">
          Initializing WebGL Fluid Telemetry Shader...
        </span>
      </div>
    ),
  }
);

const SupplyNetwork3D = dynamic(
  () => import("./SupplyNetwork3D").then((m) => m.SupplyNetwork3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[480px] sm:h-[560px] w-full items-center justify-center rounded-3xl border border-[#d2ff00]/20 bg-[#111111]">
        <span className="t-shimmer-text font-mono-tech text-xs">
          Loading 3D Telemetry Mother-Hub &amp; Autonomous Shuttles...
        </span>
      </div>
    ),
  }
);

type ActiveView = "overview" | "twin" | "radar" | "replenish" | "gaps" | "security";

const NAV_TABS: Array<{ id: ActiveView; label: string; icon: React.ElementType }> = [
  { id: "overview", label: "Overview", icon: Layers },
  { id: "twin", label: "3D Twin", icon: Box },
  { id: "radar", label: "Ghost Radar", icon: Radar },
  { id: "replenish", label: "Replenish", icon: Truck },
  { id: "gaps", label: "IDST & FEFO", icon: ArrowLeftRight },
  { id: "security", label: "DB & Security", icon: ShieldCheck },
];

const MARQUEE_ITEMS = [
  "DARKSYNC 05",
  "ZERO GHOST INVENTORY",
  "9-MIN PEER IDST SHUTTLES",
  "FEFO EXPIRY SHIELD",
  "10-MIN SLA PRECISION",
  "CBM RACK OPTIMIZER",
  "OWASP LLM GUARDED",
  "HARMONIA27 · FLOWFORGE",
];

interface DarkSyncAppProps {
  initialSnapshot: NetworkSnapshot;
  initialStorageMode: string;
  initialGeminiConfigured: boolean;
}

export function DarkSyncApp({
  initialSnapshot,
  initialStorageMode,
  initialGeminiConfigured,
}: DarkSyncAppProps) {
  const [snapshot, setSnapshot] = useState<NetworkSnapshot>(initialSnapshot);
  const [storageMode] = useState(initialStorageMode);
  const [serverGeminiConfigured] = useState(initialGeminiConfigured);
  const [activeView, setActiveView] = useState<ActiveView>("overview");
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    initialSnapshot.darkStores[0]?.id ?? "ds-indiranagar"
  );
  const [crateBudget, setCrateBudget] = useState<number>(
    initialSnapshot.motherHub.dailyCrateCapacity
  );
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [geminiKey, setGeminiKey] = useState<string>("");
  const [keyModalOpen, setKeyModalOpen] = useState<boolean>(false);
  const [contactOpen, setContactOpen] = useState<boolean>(false);
  const [waveSeconds, setWaveSeconds] = useState<number>(518); // 08:38 next hub wave countdown

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroTextY = useTransform(heroScroll, [0, 1], [0, -52]);
  const heroCanvasScale = useTransform(heroScroll, [0, 1], [1, 0.94]);
  const heroCanvasRotateX = useTransform(heroScroll, [0, 1], [0, 6]);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("darksync_gemini_key");
      if (saved) setGeminiKey(saved);
    } catch {
      // ignore storage restrictions
    }
    const timer = setInterval(() => {
      setWaveSeconds((prev) => (prev > 1 ? prev - 1 : 600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (totalSec: number) => {
    const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const secs = String(totalSec % 60).padStart(2, "0");
    return `00:${mins}:${secs}`;
  };

  // Silky-smooth GPU-composited page transformation (zero timeout stutter / zero flash)
  const switchView = (next: ActiveView) => {
    if (next === activeView) return;
    setActiveView(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3400);
  };

  const handleSaveGeminiKey = (key: string) => {
    setGeminiKey(key);
    try {
      if (key) sessionStorage.setItem("darksync_gemini_key", key);
      else sessionStorage.removeItem("darksync_gemini_key");
    } catch {
      // ignore
    }
    showToast(key ? "Gemini 2.5 Flash key activated for this session." : "Session key cleared.");
  };

  const runNetworkAction = async (
    action: string,
    payload: Record<string, unknown> = {}
  ) => {
    setBusyAction(action);
    try {
      const res = await fetch("/api/network", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload }),
      });
      const json = await res.json();
      if (json.ok && json.data) {
        setSnapshot(json.data);
        if (json.message) showToast(json.message);
      }
    } catch {
      showToast("Failed to update network state.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleAuditLogsUpdated = (logs: SecurityAuditEvent[]) => {
    setSnapshot((prev) => ({
      ...prev,
      securityAuditLogs: logs,
      kpis: {
        ...prev.kpis,
        securityBlocksCount: logs.filter(
          (l) => l.eventType === "BLOCK_INJECTION" || l.eventType === "BLOCK_RATE_LIMIT"
        ).length,
      },
    }));
  };

  const hasLiveGemini = Boolean(geminiKey || serverGeminiConfigured);

  return (
    <div className="relative min-h-screen bg-tactical-grid text-[#f4f4ee]">
      {/* Active Theory Radial ASCII Slash-Matrix Preloader */}
      <ActiveTheoryPreloader />

      {/* Active Theory Specular Cursor Light-Trail */}
      <SpecularCursorTrail />

      {/* Full-Page Multi-Act Scroll-Reactive 3D World */}
      <Background3DCanvas />

      {/* Acid-Lime Top Scroll Progress Rail */}
      <motion.div
        style={{ scaleX: smoothProgress }}
        className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-cyan-400 via-[#d2ff00] to-[#d2ff00]"
      />

      {/* Active Theory Diagonal Shutter Pulse on View Switch */}
      <motion.div
        key={`scan-${activeView}`}
        initial={{ scaleX: 0, opacity: 1, originX: 0 }}
        animate={{ scaleX: 1, opacity: 0 }}
        transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none fixed left-0 right-0 top-[61px] z-50 h-[2px] bg-gradient-to-r from-cyan-400 via-[#d2ff00] to-white shadow-[0_0_16px_#d2ff00]"
      />

      {/* Sticky Editorial Ink Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#111111]/88 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => switchView("overview")}
            className="flex items-center gap-2.5 text-left"
          >
            <DarkSyncLogo
              size={36}
              className="shrink-0 rounded-[10px] shadow-lg shadow-[#d2ff00]/20"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold tracking-tight text-white">
                  DARKSYNC
                </span>
                <span className="rounded bg-[#d2ff00]/15 px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#d2ff00]">
                  05 · LN4 EDITION
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-zinc-400">
                Ghost-Inventory &amp; Hub Replenishment OS
              </p>
            </div>
          </button>

          {/* Sliding Segmented Pill Navigation */}
          <nav
            aria-label="Primary sections"
            className="flex items-center gap-1 rounded-full border border-white/10 bg-[#18181b]/90 p-1"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchView(tab.id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active ? "text-[#111111]" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="darksyncActiveTab"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#d2ff00]"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10 hidden md:inline">
                    <ScrambleText text={tab.label.toUpperCase()} />
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Active Theory Capsule Controls: Audio Waveform + Contact Overlay + Gemini Key */}
          <div className="flex items-center gap-2">
            <AudioWaveformPill />

            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="t-btn-press hidden items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-zinc-200 hover:border-cyan-400/70 hover:text-cyan-300 lg:inline-flex"
            >
              <Globe className="h-3.5 w-3.5" />
              <ScrambleText text="CONTACT" />
            </button>

            <button
              type="button"
              onClick={() => setKeyModalOpen(true)}
              className={`t-btn-press inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                hasLiveGemini
                  ? "border-[#d2ff00]/50 bg-[#d2ff00]/15 text-[#d2ff00]"
                  : "border-white/20 bg-white/5 text-white hover:border-[#d2ff00] hover:text-[#d2ff00]"
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {hasLiveGemini ? "Gemini Live" : "Gemini Key"}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Toast Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 12, filter: "blur(4px)" }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-[#d2ff00]/50 bg-[#111111]/95 px-5 py-3 text-xs font-semibold text-[#f4f4ee] shadow-2xl backdrop-blur-lg"
          >
            <CheckCircle2 className="h-4 w-4 text-[#d2ff00]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Views */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6">
        <AnimatePresence mode="wait">
          {activeView === "overview" && (
            <motion.div
              key="view-overview"
              initial={{ opacity: 0, y: 18, scale: 0.99, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, scale: 0.99, filter: "blur(4px)" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-20"
            >
              {/* ACT 1: EXACT ACTIVE THEORY FULLSCREEN GLSL FLUID HERO BLENDED FOR DARKSYNC */}
              <ActiveTheoryHero
                snapshot={snapshot}
                waveCountdown={formatCountdown(waveSeconds)}
                busyAction={busyAction}
                onSimulateSpike={() =>
                  runNetworkAction("simulate_spike", { darkStoreId: selectedStoreId })
                }
                onOpenIdstLab={() => switchView("gaps")}
                onOpenTwin={() => switchView("twin")}
              />

              {/* INTERACTIVE 3D INDUSTRIAL SUPPLY NETWORK STAGE */}
              <ScrollVelocitySection maxSkew={1.8}>
              <section ref={heroRef} className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <motion.div style={{ y: heroTextY }}>
                    <span className="font-mono-tech text-[11px] uppercase tracking-widest text-[#d2ff00]">
                      Act 01.5 · 3D Industrial Digital Twin
                    </span>
                    <h2 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
                      Live Mother-Hub &amp;{" "}
                      <span className="font-editorial italic font-normal text-[#d2ff00]">
                        Autonomous
                      </span>{" "}
                      Shuttles
                    </h2>
                  </motion.div>
                  <button
                    type="button"
                    onClick={() => switchView("twin")}
                    className="t-btn-press inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono-tech text-xs font-semibold text-white hover:border-[#d2ff00] hover:text-[#d2ff00]"
                  >
                    Fullscreen 3D Twin <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <motion.div
                  style={{
                    scale: heroCanvasScale,
                    rotateX: heroCanvasRotateX,
                    transformPerspective: 1200,
                  }}
                >
                  <SupplyNetwork3D
                    motherHub={snapshot.motherHub}
                    darkStores={snapshot.darkStores}
                    replenishmentOrders={snapshot.replenishmentOrders}
                    interStoreTransfers={snapshot.interStoreTransfers}
                    selectedStoreId={selectedStoreId}
                    onSelectStore={setSelectedStoreId}
                    scrollReactive={false}
                    allowWheelZoom={false}
                    heightClass="h-[460px] sm:h-[520px]"
                  />
                </motion.div>
              </section>
              </ScrollVelocitySection>

              {/* KINETIC ACID-LIME MARQUEE STRIP */}
              <div className="-mx-4 overflow-hidden border-y border-[#d2ff00]/30 bg-[#d2ff00] py-2.5 text-[#111111] sm:-mx-6 sm:rounded-2xl">
                <div className="animate-ln-marquee flex items-center gap-8 whitespace-nowrap font-mono-tech text-xs font-bold uppercase tracking-widest">
                  {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((text, i) => (
                    <span key={i} className="inline-flex items-center gap-8">
                      <span>{text}</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[#111111]" />
                    </span>
                  ))}
                </div>
              </div>

              {/* ACT 2: LANDO NORRIS SIGNATURE WARM OFF-WHITE EDITORIAL CANVAS ("ON-FLOOR / OFF-FLOOR") */}
              <ScrollVelocitySection maxSkew={2.2}>
              <section className="editorial-canvas overflow-hidden rounded-[2rem] p-6 shadow-2xl sm:p-10 lg:p-12">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-8">
                  <div>
                    <span className="inline-block rounded-full bg-[#111111] px-3 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-widest text-[#d2ff00]">
                      Dual-World Architecture · Inspired by OFF+BRAND
                    </span>
                    <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-[#111111] sm:text-5xl">
                      On-Floor{" "}
                      <span className="font-editorial italic font-normal text-zinc-500">&amp;</span>{" "}
                      Off-Floor Control
                    </h2>
                  </div>
                  <p className="max-w-sm text-xs leading-relaxed text-zinc-600 sm:text-sm">
                    Separating hyper-local dark-store shelf execution from city-wide Mother-Hub
                    and peer shuttle routing—just like telemetry separates on-track pace from pit
                    wall strategy.
                  </p>
                </div>

                <div className="mt-8 grid gap-6 lg:grid-cols-2">
                  {/* ON-FLOOR CARD */}
                  <div className="flex flex-col justify-between rounded-3xl border border-black/12 bg-white p-7 transition hover:border-black/30">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-zinc-500">
                          01 · ON-FLOOR EXECUTION
                        </span>
                        <span className="rounded-full bg-[#d2ff00] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#111111]">
                          {snapshot.kpis.frozenSkusCount} ATP FROZEN
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-bold text-[#111111]">
                        Bayesian Ghost Radar &amp; FEFO Shield
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                        Fuses picker scan-timeouts, rider basket-drop spikes, and Poisson zero-sale
                        silence to auto-freeze phantom SKUs on the consumer app before pickers
                        waste 90 seconds hunting empty bins.
                      </p>

                      <div className="mt-6 space-y-2.5">
                        {snapshot.ghostAlerts.slice(0, 2).map((alert) => (
                          <div
                            key={alert.id}
                            className="flex items-center justify-between rounded-2xl border border-black/10 bg-[#f4f4ee] px-4 py-3"
                          >
                            <div>
                              <p className="text-xs font-bold text-[#111111]">{alert.skuName}</p>
                              <p className="font-mono-tech text-[11px] text-zinc-600">
                                {alert.darkStoreName} · ERP {alert.erpBookQty} → True{" "}
                                {alert.estimatedTrueQty}
                              </p>
                            </div>
                            <span className="rounded-full bg-[#111111] px-2.5 py-1 font-mono-tech text-[11px] font-bold text-[#d2ff00]">
                              {Math.round(alert.ghostProbability * 100)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => switchView("radar")}
                      className="t-btn-press mt-6 inline-flex items-center justify-between rounded-2xl bg-[#111111] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-zinc-800"
                    >
                      <span>Enter Ghost Radar</span>
                      <ArrowRight className="h-4 w-4 text-[#d2ff00]" />
                    </button>
                  </div>

                  {/* OFF-FLOOR CARD */}
                  <div className="flex flex-col justify-between rounded-3xl border border-black/12 bg-[#111111] p-7 text-[#f4f4ee]">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-zinc-400">
                          02 · OFF-FLOOR NETWORK
                        </span>
                        <span className="rounded-full bg-[#d2ff00] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#111111]">
                          {snapshot.kpis.activeIdstCount} PEER SHUTTLES
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-2xl font-bold text-white">
                        Peer IDST Shuttles &amp; Mother-Hub Waves
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                        Instead of waiting 40 minutes for a central DC truck, DarkSync pairs
                        surplus neighbor pods for 9-minute peer-to-peer shuttles with atomic
                        in-transit locks—backed by CBM-constrained Mother-Hub waves.
                      </p>

                      <div className="mt-6 space-y-2.5">
                        {snapshot.interStoreTransfers.slice(0, 2).map((tr) => (
                          <div
                            key={tr.id}
                            className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#1a1a1d] px-4 py-3"
                          >
                            <div>
                              <p className="text-xs font-bold text-white">
                                {tr.skuName} (+{tr.transferQty})
                              </p>
                              <p className="font-mono-tech text-[11px] text-zinc-400">
                                {tr.fromStoreName} → {tr.toStoreName}
                              </p>
                            </div>
                            <span className="rounded-full bg-[#d2ff00]/15 px-2.5 py-1 font-mono-tech text-[11px] font-bold text-[#d2ff00]">
                              {tr.etaMinutes}m ETA
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => switchView("gaps")}
                      className="t-btn-press mt-6 inline-flex items-center justify-between rounded-2xl bg-[#d2ff00] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#111111]"
                    >
                      <span>Launch IDST &amp; FEFO Lab</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </section>
              </ScrollVelocitySection>

              {/* ACT 3: ACTIVE THEORY /WORK 3D HORIZONTAL POD CAROUSEL + CHATDOM FILTER + CASE ROOM */}
              <PodCarousel3D
                darkStores={snapshot.darkStores}
                selectedStoreId={selectedStoreId}
                onSelectStore={setSelectedStoreId}
                onSimulateSpike={(storeId) =>
                  runNetworkAction("simulate_spike", { darkStoreId: storeId })
                }
                onOpenTwin={() => switchView("twin")}
              />

              {/* ACT 3.5: HARMONIA27 · TRACK 04 FLOWFORGE — 10 SURE-SHOT WINNING IDEAS */}
              <ScrollVelocitySection maxSkew={2.2}>
                <FlowForgeIdeasSection
                  onLaunchTwin={() => switchView("twin")}
                  onLaunchInnovations={() => switchView("gaps")}
                />
              </ScrollVelocitySection>

              {/* ACT 4 & 5: ACTIVE THEORY // THE LAB -> HEX WALL + GEMINI AI COPILOT */}
              <ScrollVelocitySection maxSkew={1.8}>
                <section className="space-y-5">
                  <ActiveTheoryLabHeader onOpenSecurity={() => switchView("security")} />

                  <GeminiCopilotPanel
                    geminiKey={geminiKey}
                    serverConfigured={serverGeminiConfigured}
                    onOpenKeyModal={() => setKeyModalOpen(true)}
                    onAuditLogsUpdated={handleAuditLogsUpdated}
                  />
                </section>
              </ScrollVelocitySection>

              {/* ACT 6: ACTIVE THEORY SEAMLESS LOOP CLOSING FOOTER */}
              <ActiveTheoryLoopFooter
                onOpenContact={() => setContactOpen(true)}
                onOpenSecurity={() => switchView("security")}
                onLoopToTop={() => {
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
              />
            </motion.div>
          )}

          {activeView === "twin" && (
            <motion.div
              key="view-twin"
              initial={{ opacity: 0, y: 18, scale: 0.985, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, scale: 0.985, filter: "blur(5px)" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-bold text-white">
                    3D Telemetry{" "}
                    <span className="font-editorial italic font-normal text-[#d2ff00]">
                      Digital Twin
                    </span>
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Inspect authored ASRS Mother-Hub, live 3D CBM rack gauges, and autonomous IDST
                    shuttles.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    runNetworkAction("simulate_spike", { darkStoreId: selectedStoreId })
                  }
                  className="t-btn-press inline-flex items-center gap-2 rounded-full bg-[#d2ff00] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111111]"
                >
                  <Flame className="h-4 w-4" /> Inject Spike on Selected Pod
                </button>
              </div>

              <SupplyNetwork3D
                motherHub={snapshot.motherHub}
                darkStores={snapshot.darkStores}
                replenishmentOrders={snapshot.replenishmentOrders}
                interStoreTransfers={snapshot.interStoreTransfers}
                selectedStoreId={selectedStoreId}
                onSelectStore={setSelectedStoreId}
                allowWheelZoom={true}
                heightClass="h-[580px]"
              />
            </motion.div>
          )}

          {activeView === "radar" && (
            <motion.div
              key="view-radar"
              initial={{ opacity: 0, y: 18, scale: 0.985, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, scale: 0.985, filter: "blur(5px)" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-3xl font-bold text-white">
                    Ghost Inventory{" "}
                    <span className="font-editorial italic font-normal text-[#d2ff00]">Radar</span>
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Freeze consumer ATP instantly to block doomed orders, or reconcile ERP book
                    stock in one click.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => runNetworkAction("simulate_spike")}
                  className="t-btn-press inline-flex items-center gap-2 rounded-full bg-[#d2ff00] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111111]"
                >
                  <AlertTriangle className="h-4 w-4" /> Simulate Ghost Drift
                </button>
              </div>

              <div className="glass-panel overflow-hidden rounded-3xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-white/10 bg-[#141416] font-mono-tech text-[11px] uppercase text-zinc-400">
                      <tr>
                        <th className="px-5 py-3.5">SKU &amp; Dark Store</th>
                        <th className="px-5 py-3.5">ERP vs True</th>
                        <th className="px-5 py-3.5">Ghost Prob</th>
                        <th className="px-5 py-3.5">Primary Telemetry Signal</th>
                        <th className="px-5 py-3.5">At Risk (INR)</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {snapshot.ghostAlerts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-10 text-center text-zinc-400">
                            All dark stores synchronized — zero active ghost alerts.
                          </td>
                        </tr>
                      ) : (
                        snapshot.ghostAlerts.map((alert) => (
                          <tr key={alert.id} className="hover:bg-white/[0.03]">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-white">{alert.skuName}</p>
                              <p className="font-mono-tech text-[11px] text-zinc-400">
                                {alert.skuCode} · {alert.darkStoreName}
                              </p>
                            </td>
                            <td className="px-5 py-4 font-mono-tech text-xs tabular-nums">
                              <span className="text-zinc-400">{alert.erpBookQty}</span> →{" "}
                              <span className="font-bold text-[#d2ff00]">
                                {alert.estimatedTrueQty}
                              </span>{" "}
                              <span className="text-red-400">(-{alert.ghostUnits})</span>
                            </td>
                            <td className="px-5 py-4">
                              <span className="rounded-full bg-red-500/20 px-2.5 py-1 font-mono-tech text-xs font-semibold text-red-300 tabular-nums">
                                {Math.round(alert.ghostProbability * 100)}%
                              </span>
                            </td>
                            <td className="px-5 py-4 text-xs text-zinc-300">
                              {alert.primarySignal}
                            </td>
                            <td className="px-5 py-4 font-mono-tech text-xs font-semibold text-[#d2ff00] tabular-nums">
                              ₹{alert.revenueAtRiskInr.toLocaleString("en-IN")}
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={busyAction !== null}
                                  onClick={() =>
                                    runNetworkAction("toggle_frontend_lock", {
                                      inventoryId: alert.inventoryId,
                                    })
                                  }
                                  className={`t-btn-press inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
                                    alert.frontendLocked
                                      ? "bg-[#d2ff00]/20 text-[#d2ff00] ring-[#d2ff00]/50"
                                      : "bg-zinc-800/80 text-zinc-300 ring-zinc-700"
                                  }`}
                                >
                                  {alert.frontendLocked ? (
                                    <>
                                      <Lock className="h-3 w-3" /> Frozen
                                    </>
                                  ) : (
                                    <>
                                      <Unlock className="h-3 w-3" /> Freeze ATP
                                    </>
                                  )}
                                </button>
                                <button
                                  type="button"
                                  disabled={busyAction !== null}
                                  onClick={() =>
                                    runNetworkAction("resolve_ghost", {
                                      inventoryId: alert.inventoryId,
                                    })
                                  }
                                  className="t-btn-press inline-flex items-center gap-1.5 rounded-full bg-[#d2ff00] px-3.5 py-1.5 text-xs font-bold text-[#111111]"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" /> Reconcile
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === "replenish" && (
            <motion.div
              key="view-replenish"
              initial={{ opacity: 0, y: 18, scale: 0.985, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, scale: 0.985, filter: "blur(5px)" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6"
            >
              <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
                <div>
                  <h1 className="font-display text-3xl font-bold text-white">
                    Mother-Hub{" "}
                    <span className="font-editorial italic font-normal text-[#d2ff00]">
                      Replenishment
                    </span>
                  </h1>
                  <p className="mt-1 text-xs text-zinc-400">
                    {snapshot.motherHub.name} · CBM rack-aware crate allocation weighted by 4-hour
                    velocity, perishability, and ghost-drift urgency.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <label className="flex flex-col text-xs text-zinc-300">
                    <span className="font-mono-tech text-[11px] text-[#d2ff00]">
                      Crate Budget: {crateBudget} crates
                    </span>
                    <input
                      type="range"
                      min={40}
                      max={240}
                      step={10}
                      value={crateBudget}
                      onChange={(e) => setCrateBudget(Number(e.target.value))}
                      className="mt-1.5 w-48 accent-[#d2ff00]"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => runNetworkAction("optimize", { crateBudget })}
                    className="t-btn-press inline-flex items-center gap-2 rounded-full bg-[#d2ff00] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#111111]"
                  >
                    <Cpu className="h-4 w-4" /> Optimize Wave
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {snapshot.replenishmentOrders.map((order) => (
                  <TiltCard key={order.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono-tech text-[11px] text-[#d2ff00]">
                          {order.darkStoreName} · ETA {order.etaMinutes} min
                        </p>
                        <h3 className="mt-0.5 font-display text-base font-bold text-white">
                          {order.skuName}
                        </h3>
                        <p className="mt-1 text-xs text-zinc-400">{order.reason}</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold ${
                          order.status === "DELIVERED"
                            ? "bg-[#d2ff00]/20 text-[#d2ff00]"
                            : order.status === "DISPATCHED"
                            ? "bg-orange-500/20 text-orange-300"
                            : "bg-white/10 text-zinc-200"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5">
                      <div className="flex items-center gap-4 font-mono-tech text-xs">
                        <span className="text-white">
                          +{order.recommendedQty} units ({order.cratesAllocated} crates)
                        </span>
                        <span className="text-[#d2ff00]">Score {order.priorityScore}</span>
                      </div>

                      {order.status !== "DELIVERED" && (
                        <button
                          type="button"
                          disabled={busyAction !== null}
                          onClick={() =>
                            runNetworkAction("dispatch_order", { orderId: order.id })
                          }
                          className="t-btn-press inline-flex items-center gap-1.5 rounded-full bg-[#d2ff00] px-3.5 py-1.5 text-xs font-bold text-[#111111]"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          {order.status === "PLANNED" ? "Dispatch" : "Mark Delivered"}
                        </button>
                      )}
                    </div>
                  </TiltCard>
                ))}
              </div>
            </motion.div>
          )}

          {activeView === "gaps" && (
            <motion.div
              key="view-gaps"
              initial={{ opacity: 0, y: 18, scale: 0.985, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, scale: 0.985, filter: "blur(5px)" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
              <GapInnovationsView
                snapshot={snapshot}
                busyAction={busyAction}
                onAction={runNetworkAction}
              />
            </motion.div>
          )}

          {activeView === "security" && (
            <motion.div
              key="view-security"
              initial={{ opacity: 0, y: 18, scale: 0.985, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -14, scale: 0.985, filter: "blur(5px)" }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8"
            >
              <div>
                <h1 className="font-display text-3xl font-bold text-white">
                  PostgreSQL 3NF &amp;{" "}
                  <span className="font-editorial italic font-normal text-[#d2ff00]">
                    OWASP Security
                  </span>
                </h1>
                <p className="mt-1 text-xs text-zinc-400">
                  Production database design + real-time LLM01/LLM04/LLM06 guardrails audit log.
                </p>
              </div>
              <SchemaSecurityView
                auditLogs={snapshot.securityAuditLogs}
                storageMode={storageMode}
              />
              <GeminiCopilotPanel
                geminiKey={geminiKey}
                serverConfigured={serverGeminiConfigured}
                onOpenKeyModal={() => setKeyModalOpen(true)}
                onAuditLogsUpdated={handleAuditLogsUpdated}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Branded Editorial Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#111111]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 py-6 sm:px-6">
          <div className="flex items-center gap-3">
            <DarkSyncLogo size={30} className="rounded-[9px]" />
            <div>
              <p className="font-display text-sm font-bold tracking-tight text-white">
                DARKSYNC <span className="font-mono-tech text-[10px] text-[#d2ff00]">// 05</span>
              </p>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                HARMONIA27 · TRACK 04: FLOWFORGE · IEEE-CIS &amp; iDataMind
              </p>
            </div>
          </div>
          <p className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            100% PURE SOFTWARE · BAYESIAN GHOST RADAR · PEER IDST · FEFO SHIELD
          </p>
        </div>
      </footer>

      <SystemContactOverlay
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        onOpenGeminiModal={() => setKeyModalOpen(true)}
      />

      <GeminiKeyModal
        open={keyModalOpen}
        onClose={() => setKeyModalOpen(false)}
        apiKey={geminiKey}
        serverConfigured={serverGeminiConfigured}
        onSaveKey={handleSaveGeminiKey}
      />
    </div>
  );
}
