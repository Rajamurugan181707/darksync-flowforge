"use client";

import React from "react";
import {
  ArrowLeftRight,
  CloudRain,
  Clock,
  Flame,
  Lock,
  Percent,
  ShieldAlert,
  Sun,
  Trophy,
  CheckCircle2,
  PackageX,
} from "lucide-react";
import type { NetworkSnapshot, SurgeScenario } from "@/lib/types";
import { TiltCard } from "./TiltCard";

interface GapInnovationsViewProps {
  snapshot: NetworkSnapshot;
  busyAction: string | null;
  onAction: (action: string, payload?: Record<string, unknown>) => void;
}

const SURGE_MODES: Array<{
  id: SurgeScenario;
  label: string;
  desc: string;
  icon: React.ElementType;
}> = [
  { id: "NORMAL", label: "Baseline Urban Flow", desc: "Standard Bengaluru velocity", icon: Clock },
  { id: "MONSOON_RAIN", label: "Monsoon Downpour", desc: "+65% hot bev / essentials", icon: CloudRain },
  { id: "IPL_MATCH_NIGHT", label: "IPL Match Night", desc: "+90% cold brew & gelato", icon: Trophy },
  { id: "MORNING_DAIRY_RUSH", label: "7AM Dairy Rush", desc: "+110% A2 milk & bakery", icon: Sun },
];

const GAP_MATRIX = [
  {
    competitorGap: "RELEX / Increff run daily or multi-hour DC waves — too slow for 10-min dark-store surges",
    darkSyncFix: "Peer-to-Peer Inter-Dark-Store Transfers (IDST) with atomic in-transit stock locks (9–13 min ETA)",
  },
  {
    competitorGap: "Pickers waste 40–90s hunting phantom SKUs, breaking the <3-min picking SLA",
    darkSyncFix: "Auto-Freeze Consumer App ATP Soft-Lock triggered at ≥72% ghost probability",
  },
  {
    competitorGap: "Perishables expire behind newer stock in cramped 2,500 sq.ft. aisles, creating hidden shrinkage",
    darkSyncFix: "FEFO Expiry Shield with batch lot tracking + 1-click dynamic flash markdowns",
  },
  {
    competitorGap: "Doorstep rejections & damaged returns re-enter sellable ATP unverified",
    darkSyncFix: "Reverse-Logistics Quarantine Buffer separating returned units from live ATP until QA-cleared",
  },
];

export function GapInnovationsView({
  snapshot,
  busyAction,
  onAction,
}: GapInnovationsViewProps) {
  const quarantinedItems = snapshot.inventory.filter((i) => i.quarantineReturnQty > 0);

  return (
    <div className="space-y-8">
      <div className="glass-panel rounded-3xl border border-amber-500/25 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono-tech text-[11px] uppercase tracking-wider text-amber-400">
              Competitive Intelligence · RELEX vs Increff vs Blinkit/Zepto WMS
            </span>
            <h1 className="mt-1 font-display text-2xl font-bold text-white">
              Industry Gaps Closed by DarkSync v3
            </h1>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-mono-tech text-xs font-semibold text-emerald-300">
            5 Market Gaps Engineered Live
          </span>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {GAP_MATRIX.map((row) => (
            <div
              key={row.darkSyncFix}
              className="rounded-2xl border border-white/10 bg-zinc-950/75 p-4"
            >
              <p className="text-[11px] font-medium text-red-300/90">
                Existing Market Gap: {row.competitorGap}
              </p>
              <p className="mt-1.5 text-xs font-semibold text-amber-200">
                DarkSync Solution: {row.darkSyncFix}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Gap 4: Hyper-Local Micro-Burst Demand Shock Simulator */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Hyper-Local Micro-Burst Surge Simulator
            </h2>
            <p className="text-xs text-slate-400">
              Enterprise tools lag behind 15-minute local shocks. Switch demand regimes to recalculate
              ROP, CBM rack headroom, IDST shuttles, and Mother-Hub waves live.
            </p>
          </div>
          <span className="rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 font-mono-tech text-xs text-amber-300">
            ACTIVE: {snapshot.activeSurge.replaceAll("_", " ")}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SURGE_MODES.map((m) => {
            const Icon = m.icon;
            const active = snapshot.activeSurge === m.id;
            return (
              <button
                key={m.id}
                type="button"
                disabled={busyAction !== null}
                onClick={() => onAction("trigger_surge", { scenario: m.id })}
                className={`t-btn-press flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-amber-400 bg-amber-500/15 text-white shadow-lg shadow-amber-500/15"
                    : "border-white/10 bg-zinc-950/65 text-zinc-300 hover:border-zinc-600"
                }`}
              >
                <Icon className={`mt-0.5 h-4 w-4 ${active ? "text-amber-300" : "text-zinc-400"}`} />
                <div>
                  <p className="font-display text-sm font-semibold">{m.label}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{m.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gap 1: Peer-to-Peer Inter-Dark-Store Transfers (IDST) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Peer-to-Peer Inter-Dark-Store Transfers (IDST)
            </h2>
            <p className="text-xs text-slate-400">
              Shuttles surplus stock from nearby dark stores in 9–13 min instead of waiting 35+ min
              for the Mother-Hub—with atomic in-transit stock locks preventing double-selling.
            </p>
          </div>
          <span className="font-mono-tech text-xs text-purple-300">
            {snapshot.interStoreTransfers.length} peer routes detected
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {snapshot.interStoreTransfers.length === 0 ? (
            <div className="glass-panel col-span-2 rounded-2xl p-6 text-center text-xs text-slate-400">
              All peer stores balanced. Trigger a Ghost Spike or Surge to generate new IDST shuttles.
            </div>
          ) : (
            snapshot.interStoreTransfers.map((tr) => (
              <TiltCard key={tr.id} glowColor="rgba(249, 115, 22, 0.22)" className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-orange-300">
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      {tr.fromStoreName} → {tr.toStoreName}
                    </div>
                    <h3 className="mt-1 font-display text-base font-semibold text-white">
                      {tr.skuName} (+{tr.transferQty} units)
                    </h3>
                    <p className="mt-1 text-xs text-zinc-400">
                      {tr.distanceKm} km · ETA {tr.etaMinutes} min ·{" "}
                      <span className="text-emerald-300">
                        Saves {tr.savedMinutesVsHub} min vs Mother-Hub
                      </span>
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold ${
                      tr.status === "COMPLETED"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : tr.status === "IN_TRANSIT"
                        ? "bg-orange-500/20 text-orange-200"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {tr.status}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="inline-flex items-center gap-1 font-mono-tech text-[11px] text-zinc-400">
                    <Lock className="h-3 w-3 text-orange-400" />
                    {tr.inTransitLocked ? "Atomic In-Transit Lock Active" : "Ready for Atomic Lock"}
                  </span>

                  {tr.status !== "COMPLETED" && (
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => onAction("execute_idst", { transferId: tr.id })}
                      className="t-btn-press rounded-xl bg-orange-500/25 px-3.5 py-1.5 text-xs font-semibold text-orange-100 ring-1 ring-orange-400/40 hover:bg-orange-500/35"
                    >
                      {tr.status === "RECOMMENDED" ? "Launch Peer Shuttle" : "Confirm Receipt"}
                    </button>
                  )}
                </div>
              </TiltCard>
            ))
          )}
        </div>
      </div>

      {/* Gap 3 & Gap 5: FEFO Expiry Shield + Reverse-Logistics Return Quarantine */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                FEFO Expiry Shield &amp; Flash Markdowns
              </h2>
              <p className="text-xs text-slate-400">
                Perishable batches under 24h shelf life. Trigger dynamic markdowns before write-off.
              </p>
            </div>
            <span className="font-mono-tech text-xs font-semibold text-amber-300">
              ₹{snapshot.kpis.expiryValueAtRiskInr.toLocaleString("en-IN")} at risk
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {snapshot.fefoAlerts.map((f) => (
              <div
                key={f.inventoryId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-semibold text-white">
                      {f.skuName}
                    </span>
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-amber-300">
                      {f.expiryHoursRemaining}h left
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono-tech text-[11px] text-slate-400">
                    {f.darkStoreName} · {f.batchCode} · {f.qtyAtRisk} units (₹
                    {f.valueAtRiskInr.toLocaleString("en-IN")})
                  </p>
                  <p className="mt-1 text-xs text-cyan-300">{f.recommendedAction}</p>
                </div>

                {f.markdownPct === 0 ? (
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() =>
                      onAction("apply_fefo_markdown", {
                        inventoryId: f.inventoryId,
                        discountPct: f.expiryHoursRemaining <= 10 ? 30 : 20,
                      })
                    }
                    className="t-btn-press inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3 py-1.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-400/40 hover:bg-amber-500/30"
                  >
                    <Percent className="h-3.5 w-3.5" />
                    Apply {f.expiryHoursRemaining <= 10 ? "30%" : "20%"} Flash Markdown
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
                    <Flame className="h-3.5 w-3.5" /> {f.markdownPct}% Markdown Live
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Reverse-Logistics Return Quarantine
              </h2>
              <p className="text-xs text-slate-400">
                Doorstep rejections isolated from consumer ATP until QA-verified.
              </p>
            </div>
            <PackageX className="h-5 w-5 text-rose-400" />
          </div>

          <div className="mt-4 space-y-3">
            {quarantinedItems.length === 0 ? (
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 text-center text-xs text-emerald-300">
                <CheckCircle2 className="mx-auto mb-1.5 h-5 w-5" />
                Zero unverified doorstep returns polluting ATP.
              </div>
            ) : (
              quarantinedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-3.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">{item.skuName}</p>
                    <p className="font-mono-tech text-[11px] text-slate-400">
                      {item.darkStoreName} ·{" "}
                      <span className="text-rose-300">
                        {item.quarantineReturnQty} quarantined units
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => onAction("clear_quarantine", { inventoryId: item.id })}
                    className="t-btn-press inline-flex items-center gap-1 rounded-xl bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 ring-1 ring-cyan-400/35 hover:bg-cyan-500/25"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" /> QA Clear
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
