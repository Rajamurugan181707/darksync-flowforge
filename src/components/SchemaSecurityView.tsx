"use client";

import React from "react";
import { Database, ShieldCheck, Lock, Layers, Activity } from "lucide-react";
import type { SecurityAuditEvent } from "@/lib/types";
import { TiltCard } from "./TiltCard";

const SCHEMA_HIGHLIGHT = `-- Production PostgreSQL 16+ 3NF Schema (db/schema.sql)
CREATE TABLE dark_store_inventory (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  dark_store_id BIGINT NOT NULL REFERENCES dark_stores(id) ON DELETE CASCADE,
  sku_id BIGINT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  erp_book_qty INTEGER NOT NULL CHECK (erp_book_qty >= 0),
  estimated_true_qty INTEGER NOT NULL CHECK (estimated_true_qty >= 0),
  ghost_probability NUMERIC(5,4) NOT NULL CHECK (ghost_probability BETWEEN 0 AND 1),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (dark_store_id, sku_id)
) WITH (fillfactor = 90); -- Leaves space for HOT updates

-- Partial Index for O(log N) Active Ghost Radar Scans
CREATE INDEX idx_dsi_ghost_hot
  ON dark_store_inventory (tenant_id, ghost_probability DESC)
  WHERE ghost_probability >= 0.55;

-- GIN Index on JSONB Telemetry Signals + Multi-Tenant RLS
CREATE INDEX idx_gia_signal_payload_gin
  ON ghost_inventory_alerts USING GIN (signal_payload);

ALTER TABLE dark_store_inventory ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation_inventory ON dark_store_inventory
  USING (tenant_id = current_setting('app.current_tenant_id', true)::BIGINT);`;

export function SchemaSecurityView({
  auditLogs,
  storageMode,
}: {
  auditLogs: SecurityAuditEvent[];
  storageMode: string;
}) {
  return (
    <div className="space-y-6">
      {/* Architecture Pillars */}
      <div className="grid gap-4 md:grid-cols-3">
        <TiltCard className="p-5">
          <div className="flex items-center gap-2.5 text-cyan-300">
            <Database className="h-5 w-5" />
            <h3 className="font-display text-sm font-semibold text-white">
              3NF PostgreSQL + HOT Updates
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Uses <code className="text-cyan-300">BIGINT GENERATED ALWAYS AS IDENTITY</code>,{" "}
            <code className="text-cyan-300">TIMESTAMPTZ</code>,{" "}
            <code className="text-cyan-300">NUMERIC(12,2)</code> for INR money, explicit FK B-tree
            indexes, partial covering indexes for open ghost queues, and{" "}
            <code className="text-cyan-300">fillfactor=90</code> on hot inventory rows.
          </p>
        </TiltCard>

        <TiltCard className="p-5" glowColor="rgba(139, 92, 246, 0.2)">
          <div className="flex items-center gap-2.5 text-violet-300">
            <Lock className="h-5 w-5" />
            <h3 className="font-display text-sm font-semibold text-white">
              Multi-Tenant Row-Level Security
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Every operational table enforces PostgreSQL RLS policies scoped by{" "}
            <code className="text-violet-300">app.current_tenant_id</code> so competing
            quick-commerce operators cannot cross-query dark-store stock or replenishment routes.
          </p>
        </TiltCard>

        <TiltCard className="p-5" glowColor="rgba(16, 185, 129, 0.18)">
          <div className="flex items-center gap-2.5 text-emerald-300">
            <ShieldCheck className="h-5 w-5" />
            <h3 className="font-display text-sm font-semibold text-white">
              OWASP LLM Top 10 (2025) Guard
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Enforces LLM01 prompt-injection interception, LLM02/LLM06 output XSS &amp; PII/API-key
            scrubbing, LLM04 sliding-window rate limits, and strict HSTS/CSP HTTP headers.
          </p>
        </TiltCard>
      </div>

      {/* Code + Live Security Stream Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel overflow-hidden rounded-2xl lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-cyan-400" />
              <span className="font-mono-tech text-xs font-medium text-white">
                db/schema.sql · Active Engine: {storageMode}
              </span>
            </div>
            <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 font-mono-tech text-[10px] text-cyan-300">
              PostgreSQL 16+ Ready
            </span>
          </div>
          <pre className="overflow-x-auto p-5 font-mono-tech text-xs leading-relaxed text-slate-300">
            <code>{SCHEMA_HIGHLIGHT}</code>
          </pre>
        </div>

        <div className="glass-panel flex flex-col overflow-hidden rounded-2xl lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-400" />
              <span className="font-display text-sm font-semibold text-white">
                Live OWASP Security Audit Stream
              </span>
            </div>
            <span className="font-mono-tech text-[10px] text-slate-400">
              {auditLogs.length} events
            </span>
          </div>
          <div className="max-h-[360px] divide-y divide-slate-800/70 overflow-y-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="px-5 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 font-mono-tech text-[10px] font-semibold ${
                      log.eventType.startsWith("BLOCK")
                        ? "bg-rose-500/20 text-rose-300"
                        : log.eventType === "PII_SCRUBBED"
                        ? "bg-amber-500/20 text-amber-300"
                        : "bg-emerald-500/15 text-emerald-300"
                    }`}
                  >
                    {log.eventType}
                  </span>
                  <span className="font-mono-tech text-[10px] text-slate-500">
                    {log.ruleTriggered}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-300">{log.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
