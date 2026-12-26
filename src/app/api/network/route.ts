import { NextRequest, NextResponse } from "next/server";
import { darkSyncStore } from "@/lib/darksync-engine";
import type { SurgeScenario } from "@/lib/types";

export async function GET() {
  const snapshot = darkSyncStore.getSnapshot();
  return NextResponse.json({
    ok: true,
    storageMode: process.env.DATABASE_URL ? "postgresql" : "operational-memory",
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    data: snapshot,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = typeof body?.action === "string" ? body.action : "";

    if (action === "simulate_spike") {
      const darkStoreId =
        typeof body.darkStoreId === "string" ? body.darkStoreId : undefined;
      const affected = darkSyncStore.simulateGhostSpike(darkStoreId);
      return NextResponse.json({
        ok: true,
        message: affected
          ? `Ghost anomaly injected on ${affected.skuName} at ${affected.darkStoreName}${
              affected.frontendLocked ? " (Frontend ATP auto-frozen)." : "."
            }`
          : "No target SKU found.",
        data: darkSyncStore.getSnapshot(),
      });
    }

    if (action === "resolve_ghost") {
      const inventoryId =
        typeof body.inventoryId === "string" ? body.inventoryId : "";
      const resolved = darkSyncStore.resolveGhostAlert(inventoryId);
      if (!resolved) {
        return NextResponse.json(
          { ok: false, error: "Inventory record not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({
        ok: true,
        message: `ERP reconciled & ATP unlocked for ${resolved.skuName} (${resolved.darkStoreName}).`,
        data: darkSyncStore.getSnapshot(),
      });
    }

    if (action === "toggle_frontend_lock") {
      const inventoryId =
        typeof body.inventoryId === "string" ? body.inventoryId : "";
      const updated = darkSyncStore.toggleFrontendLock(inventoryId);
      if (!updated) {
        return NextResponse.json({ ok: false, error: "SKU not found." }, { status: 404 });
      }
      return NextResponse.json({
        ok: true,
        message: updated.frontendLocked
          ? `Consumer App ATP soft-locked for ${updated.skuName} — preventing doomed orders.`
          : `Consumer App ATP re-enabled for ${updated.skuName}.`,
        data: darkSyncStore.getSnapshot(),
      });
    }

    if (action === "execute_idst") {
      const transferId = typeof body.transferId === "string" ? body.transferId : "";
      const updated = darkSyncStore.executeInterStoreTransfer(transferId);
      if (!updated) {
        return NextResponse.json({ ok: false, error: "Transfer not found." }, { status: 404 });
      }
      return NextResponse.json({
        ok: true,
        message:
          updated.status === "IN_TRANSIT"
            ? `Peer IDST shuttle launched (${updated.fromStoreName} → ${updated.toStoreName}) with atomic in-transit stock lock.`
            : `Peer IDST completed: +${updated.transferQty} ${updated.skuName} received at ${updated.toStoreName}.`,
        data: darkSyncStore.getSnapshot(),
      });
    }

    if (action === "apply_fefo_markdown") {
      const inventoryId = typeof body.inventoryId === "string" ? body.inventoryId : "";
      const discountPct =
        typeof body.discountPct === "number" && body.discountPct >= 10 && body.discountPct <= 50
          ? body.discountPct
          : 25;
      const updated = darkSyncStore.applyFefoMarkdown(inventoryId, discountPct);
      if (!updated) {
        return NextResponse.json({ ok: false, error: "Batch not found." }, { status: 404 });
      }
      return NextResponse.json({
        ok: true,
        message: `FEFO ${discountPct}% flash markdown live on ${updated.batchCode} (${updated.skuName}) — clearance velocity boosted +45%.`,
        data: darkSyncStore.getSnapshot(),
      });
    }

    if (action === "trigger_surge") {
      const allowed: SurgeScenario[] = [
        "NORMAL",
        "MONSOON_RAIN",
        "IPL_MATCH_NIGHT",
        "MORNING_DAIRY_RUSH",
      ];
      const scenario: SurgeScenario = allowed.includes(body.scenario)
        ? body.scenario
        : "NORMAL";
      darkSyncStore.triggerSurgeScenario(scenario);
      return NextResponse.json({
        ok: true,
        message: `Hyper-local demand profile switched to ${scenario.replaceAll("_", " ")} — ROP, IDST & Mother-Hub waves recalculated.`,
        data: darkSyncStore.getSnapshot(),
      });
    }

    if (action === "clear_quarantine") {
      const inventoryId = typeof body.inventoryId === "string" ? body.inventoryId : "";
      const updated = darkSyncStore.clearReturnQuarantine(inventoryId);
      if (!updated) {
        return NextResponse.json({ ok: false, error: "Inventory record not found." }, { status: 404 });
      }
      return NextResponse.json({
        ok: true,
        message: `Reverse-logistics return quarantine QA-verified for ${updated.skuName}.`,
        data: darkSyncStore.getSnapshot(),
      });
    }

    if (action === "optimize") {
      const budget =
        typeof body.crateBudget === "number" && body.crateBudget >= 20 && body.crateBudget <= 400
          ? Math.round(body.crateBudget)
          : 180;
      darkSyncStore.runReplenishmentOptimizer(budget);
      return NextResponse.json({
        ok: true,
        message: `Replenishment optimized across ${budget} mother-hub crates (CBM-constrained).`,
        data: darkSyncStore.getSnapshot(),
      });
    }

    if (action === "dispatch_order") {
      const orderId = typeof body.orderId === "string" ? body.orderId : "";
      const updated = darkSyncStore.dispatchOrder(orderId);
      if (!updated) {
        return NextResponse.json(
          { ok: false, error: "Replenishment order not found." },
          { status: 404 }
        );
      }
      return NextResponse.json({
        ok: true,
        message: `Order ${updated.id} transitioned to ${updated.status}.`,
        data: darkSyncStore.getSnapshot(),
      });
    }

    return NextResponse.json(
      { ok: false, error: "Unsupported action." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }
}
