import {
  DarkStore,
  FefoAlert,
  GhostAlert,
  InterStoreTransfer,
  InventoryItem,
  MotherHub,
  NetworkSnapshot,
  ReplenishmentOrder,
  SecurityAuditEvent,
  StoreHealth,
  SurgeScenario,
} from "./types";

export function computeGhostMetrics(item: {
  erpBookQty: number;
  hourlyDemandVelocity: number;
  pickerTimeoutCount: number;
  riderCancelSpike: number;
  zeroSaleMinutes: number;
  quarantineReturnQty?: number;
}): { ghostProbability: number; estimatedTrueQty: number; primarySignal: string } {
  if (item.erpBookQty === 0) {
    return {
      ghostProbability: 0.04,
      estimatedTrueQty: 0,
      primarySignal: "Confirmed zero stock",
    };
  }

  const expectedSalesInGap = (item.hourlyDemandVelocity / 60) * item.zeroSaleMinutes;
  const silenceAnomaly = 1 - Math.exp(-Math.max(0, expectedSalesInGap - 0.6));
  const quarantineDrag = (item.quarantineReturnQty ?? 0) * 0.12;

  const logOdds =
    -2.65 +
    item.pickerTimeoutCount * 0.92 +
    item.riderCancelSpike * 0.68 +
    silenceAnomaly * 2.35 +
    quarantineDrag;

  const prob = Math.min(0.99, Math.max(0.02, 1 / (1 + Math.exp(-logOdds))));
  const ghostProbability = Number(prob.toFixed(3));

  const shrinkageFactor = ghostProbability >= 0.55 ? ghostProbability * 0.88 : ghostProbability * 0.2;
  const estimatedTrueQty = Math.max(
    0,
    Math.round(item.erpBookQty * (1 - shrinkageFactor)) - (item.quarantineReturnQty ?? 0)
  );

  let primarySignal = "Normal POS & shelf alignment";
  if (item.pickerTimeoutCount >= 3) {
    primarySignal = `${item.pickerTimeoutCount} consecutive picker scan timeouts`;
  } else if (item.riderCancelSpike >= 3) {
    primarySignal = `Rider basket-drop spike (${item.riderCancelSpike}x in 20m)`;
  } else if ((item.quarantineReturnQty ?? 0) >= 4) {
    primarySignal = `${item.quarantineReturnQty} un-reconciled doorstep returns in ATP`;
  } else if (silenceAnomaly > 0.65) {
    primarySignal = `Zero-sale silence (${item.zeroSaleMinutes}m vs ${item.hourlyDemandVelocity.toFixed(1)}/hr velocity)`;
  }

  return { ghostProbability, estimatedTrueQty: Math.max(0, estimatedTrueQty), primarySignal };
}

class DarkSyncStore {
  activeSurge: SurgeScenario = "NORMAL";
  motherHub: MotherHub;
  darkStores: DarkStore[];
  inventory: InventoryItem[];
  replenishmentOrders: ReplenishmentOrder[];
  interStoreTransfers: InterStoreTransfer[];
  securityAuditLogs: SecurityAuditEvent[];

  constructor() {
    this.motherHub = {
      id: "hub-blr-01",
      code: "MH-BLR-PEENYA",
      name: "Peenya Mega Mother-Hub",
      city: "Bengaluru",
      dailyCrateCapacity: 180,
      usedCrates: 112,
      activeTrucks: 14,
      position3D: [0, 0.3, 0],
    };

    this.darkStores = [
      {
        id: "ds-indiranagar",
        code: "DS-BLR-01",
        name: "Indiranagar 100ft Pod",
        zone: "East Central",
        slaMinutes: 10,
        status: "CRITICAL",
        ghostRiskScore: 86,
        activeGhostSkus: 2,
        fillRatePct: 87.4,
        stockoutRiskPct: 74,
        rackUtilizationPct: 84,
        position3D: [3.2, 0.0, -1.6],
        distanceKm: 14.2,
      },
      {
        id: "ds-koramangala",
        code: "DS-BLR-02",
        name: "Koramangala 4th Block",
        zone: "South East",
        slaMinutes: 10,
        status: "WARNING",
        ghostRiskScore: 64,
        activeGhostSkus: 1,
        fillRatePct: 92.8,
        stockoutRiskPct: 48,
        rackUtilizationPct: 79,
        position3D: [2.6, -0.1, 2.5],
        distanceKm: 16.8,
      },
      {
        id: "ds-hsr",
        code: "DS-BLR-03",
        name: "HSR Sector 2 Micro-FC",
        zone: "South",
        slaMinutes: 12,
        status: "CRITICAL",
        ghostRiskScore: 91,
        activeGhostSkus: 2,
        fillRatePct: 84.1,
        stockoutRiskPct: 82,
        rackUtilizationPct: 91,
        position3D: [-0.8, 0.1, 3.4],
        distanceKm: 19.4,
      },
      {
        id: "ds-whitefield",
        code: "DS-BLR-04",
        name: "Whitefield EPIP Hub",
        zone: "East Tech Corridor",
        slaMinutes: 15,
        status: "OPTIMAL",
        ghostRiskScore: 18,
        activeGhostSkus: 0,
        fillRatePct: 98.2,
        stockoutRiskPct: 14,
        rackUtilizationPct: 68,
        position3D: [-3.5, 0.2, 1.4],
        distanceKm: 24.5,
      },
      {
        id: "ds-jayanagar",
        code: "DS-BLR-05",
        name: "Jayanagar 4th Block",
        zone: "South Central",
        slaMinutes: 10,
        status: "WARNING",
        ghostRiskScore: 59,
        activeGhostSkus: 1,
        fillRatePct: 93.5,
        stockoutRiskPct: 41,
        rackUtilizationPct: 74,
        position3D: [-2.9, -0.1, -2.1],
        distanceKm: 13.6,
      },
      {
        id: "ds-bellandur",
        code: "DS-BLR-06",
        name: "Bellandur ORR Pod",
        zone: "Outer Ring Road",
        slaMinutes: 12,
        status: "OPTIMAL",
        ghostRiskScore: 22,
        activeGhostSkus: 0,
        fillRatePct: 97.6,
        stockoutRiskPct: 19,
        rackUtilizationPct: 63,
        position3D: [0.6, 0.15, -3.3],
        distanceKm: 21.0,
      },
    ];

    const seedItems: Array<Omit<InventoryItem, "ghostProbability" | "estimatedTrueQty">> = [
      {
        id: "inv-1",
        darkStoreId: "ds-indiranagar",
        darkStoreName: "Indiranagar 100ft Pod",
        skuCode: "SKU-MLK-A2-1L",
        skuName: "Organic A2 Cow Milk 1L",
        category: "DAIRY",
        unitPriceInr: 115,
        crateUnits: 12,
        isPerishable: true,
        erpBookQty: 38,
        safetyStockQty: 28,
        hourlyDemandVelocity: 11.4,
        pickerTimeoutCount: 4,
        riderCancelSpike: 3,
        zeroSaleMinutes: 46,
        lastVerifiedAgoMin: 142,
        frontendLocked: true,
        quarantineReturnQty: 3,
        batchCode: "LOT-A2-2612A",
        expiryHoursRemaining: 14,
        markdownPct: 0,
      },
      {
        id: "inv-2",
        darkStoreId: "ds-indiranagar",
        darkStoreName: "Indiranagar 100ft Pod",
        skuCode: "SKU-PRO-AVO-2P",
        skuName: "Hass Avocados (Pack of 2)",
        category: "PRODUCE",
        unitPriceInr: 249,
        crateUnits: 10,
        isPerishable: true,
        erpBookQty: 22,
        safetyStockQty: 15,
        hourlyDemandVelocity: 6.2,
        pickerTimeoutCount: 3,
        riderCancelSpike: 2,
        zeroSaleMinutes: 54,
        lastVerifiedAgoMin: 185,
        frontendLocked: false,
        quarantineReturnQty: 4,
        batchCode: "LOT-AVO-2512C",
        expiryHoursRemaining: 9,
        markdownPct: 0,
      },
      {
        id: "inv-3",
        darkStoreId: "ds-hsr",
        darkStoreName: "HSR Sector 2 Micro-FC",
        skuCode: "SKU-BEV-CLDBRW",
        skuName: "Artisanal Cold Brew 250ml",
        category: "BEVERAGES",
        unitPriceInr: 160,
        crateUnits: 16,
        isPerishable: false,
        erpBookQty: 44,
        safetyStockQty: 30,
        hourlyDemandVelocity: 14.0,
        pickerTimeoutCount: 5,
        riderCancelSpike: 4,
        zeroSaleMinutes: 38,
        lastVerifiedAgoMin: 210,
        frontendLocked: true,
        quarantineReturnQty: 2,
        batchCode: "LOT-CBW-1912B",
        expiryHoursRemaining: 168,
        markdownPct: 0,
      },
      {
        id: "inv-4",
        darkStoreId: "ds-hsr",
        darkStoreName: "HSR Sector 2 Micro-FC",
        skuCode: "SKU-BAK-SRDGH",
        skuName: "Country Sourdough Loaf 400g",
        category: "BAKERY",
        unitPriceInr: 195,
        crateUnits: 8,
        isPerishable: true,
        erpBookQty: 19,
        safetyStockQty: 14,
        hourlyDemandVelocity: 5.5,
        pickerTimeoutCount: 3,
        riderCancelSpike: 2,
        zeroSaleMinutes: 49,
        lastVerifiedAgoMin: 160,
        frontendLocked: false,
        quarantineReturnQty: 1,
        batchCode: "LOT-SRD-2612M",
        expiryHoursRemaining: 11,
        markdownPct: 0,
      },
      {
        id: "inv-5",
        darkStoreId: "ds-koramangala",
        darkStoreName: "Koramangala 4th Block",
        skuCode: "SKU-FRZ-GELATO",
        skuName: "Belgian Dark Choc Gelato 500ml",
        category: "FROZEN",
        unitPriceInr: 390,
        crateUnits: 8,
        isPerishable: true,
        erpBookQty: 26,
        safetyStockQty: 18,
        hourlyDemandVelocity: 7.4,
        pickerTimeoutCount: 2,
        riderCancelSpike: 3,
        zeroSaleMinutes: 34,
        lastVerifiedAgoMin: 95,
        frontendLocked: false,
        quarantineReturnQty: 2,
        batchCode: "LOT-GEL-2012F",
        expiryHoursRemaining: 72,
        markdownPct: 0,
      },
      {
        id: "inv-6",
        darkStoreId: "ds-jayanagar",
        darkStoreName: "Jayanagar 4th Block",
        skuCode: "SKU-ESS-ELECTR",
        skuName: "Hydration Electrolyte 6-Pack",
        category: "ESSENTIALS",
        unitPriceInr: 210,
        crateUnits: 12,
        isPerishable: false,
        erpBookQty: 31,
        safetyStockQty: 20,
        hourlyDemandVelocity: 8.2,
        pickerTimeoutCount: 2,
        riderCancelSpike: 2,
        zeroSaleMinutes: 41,
        lastVerifiedAgoMin: 118,
        frontendLocked: false,
        quarantineReturnQty: 0,
        batchCode: "LOT-ELC-1112E",
        expiryHoursRemaining: 720,
        markdownPct: 0,
      },
      {
        id: "inv-7",
        darkStoreId: "ds-whitefield",
        darkStoreName: "Whitefield EPIP Hub",
        skuCode: "SKU-MLK-A2-1L",
        skuName: "Organic A2 Cow Milk 1L",
        category: "DAIRY",
        unitPriceInr: 115,
        crateUnits: 12,
        isPerishable: true,
        erpBookQty: 78,
        safetyStockQty: 32,
        hourlyDemandVelocity: 9.8,
        pickerTimeoutCount: 0,
        riderCancelSpike: 0,
        zeroSaleMinutes: 6,
        lastVerifiedAgoMin: 22,
        frontendLocked: false,
        quarantineReturnQty: 0,
        batchCode: "LOT-A2-2612W",
        expiryHoursRemaining: 36,
        markdownPct: 0,
      },
      {
        id: "inv-8",
        darkStoreId: "ds-bellandur",
        darkStoreName: "Bellandur ORR Pod",
        skuCode: "SKU-BEV-CLDBRW",
        skuName: "Artisanal Cold Brew 250ml",
        category: "BEVERAGES",
        unitPriceInr: 160,
        crateUnits: 16,
        isPerishable: false,
        erpBookQty: 84,
        safetyStockQty: 28,
        hourlyDemandVelocity: 6.4,
        pickerTimeoutCount: 0,
        riderCancelSpike: 0,
        zeroSaleMinutes: 8,
        lastVerifiedAgoMin: 19,
        frontendLocked: false,
        quarantineReturnQty: 0,
        batchCode: "LOT-CBW-2412K",
        expiryHoursRemaining: 240,
        markdownPct: 0,
      },
      {
        id: "inv-9",
        darkStoreId: "ds-bellandur",
        darkStoreName: "Bellandur ORR Pod",
        skuCode: "SKU-PRO-CORIAN",
        skuName: "Hydroponic Fresh Coriander 100g",
        category: "PRODUCE",
        unitPriceInr: 45,
        crateUnits: 20,
        isPerishable: true,
        erpBookQty: 64,
        safetyStockQty: 40,
        hourlyDemandVelocity: 12.1,
        pickerTimeoutCount: 0,
        riderCancelSpike: 1,
        zeroSaleMinutes: 9,
        lastVerifiedAgoMin: 31,
        frontendLocked: false,
        quarantineReturnQty: 0,
        batchCode: "LOT-COR-2612P",
        expiryHoursRemaining: 7,
        markdownPct: 0,
      },
    ];

    this.inventory = seedItems.map((item) => {
      const m = computeGhostMetrics(item);
      return {
        ...item,
        ghostProbability: m.ghostProbability,
        estimatedTrueQty: m.estimatedTrueQty,
      };
    });

    this.replenishmentOrders = [];
    this.interStoreTransfers = [];
    this.securityAuditLogs = [
      {
        id: "sec-seed-1",
        timestamp: new Date(Date.now() - 480_000).toISOString(),
        eventType: "ALLOW",
        ruleTriggered: "OWASP_LLM_PASS",
        summary: "Verified replenishment synthesis request for HSR Sector 2 Micro-FC.",
      },
      {
        id: "sec-seed-2",
        timestamp: new Date(Date.now() - 220_000).toISOString(),
        eventType: "BLOCK_INJECTION",
        ruleTriggered: "LLM01_INSTRUCTION_OVERRIDE",
        summary: "Blocked prompt-override payload attempting system instruction extraction.",
      },
      {
        id: "sec-seed-3",
        timestamp: new Date(Date.now() - 90_000).toISOString(),
        eventType: "PII_SCRUBBED",
        ruleTriggered: "LLM06_PII_REDACTION",
        summary: "Redacted rider phone token from dispatch telemetry summary.",
      },
    ];

    this.recomputeStoreHealth();
    this.runReplenishmentOptimizer(180);
    this.computeInterStoreTransfers();
  }

  recomputeStoreHealth() {
    for (const store of this.darkStores) {
      const items = this.inventory.filter((i) => i.darkStoreId === store.id);
      if (items.length === 0) continue;

      const maxProb = Math.max(...items.map((i) => i.ghostProbability));
      const ghostCount = items.filter((i) => i.ghostProbability >= 0.55).length;
      const totalErp = items.reduce((s, i) => s + i.erpBookQty, 0);
      const totalTrue = items.reduce((s, i) => s + i.estimatedTrueQty, 0);

      store.activeGhostSkus = ghostCount;
      store.ghostRiskScore = Math.round(maxProb * 100);
      store.fillRatePct =
        totalErp > 0
          ? Number(Math.min(99.4, Math.max(72, (totalTrue / totalErp) * 100)).toFixed(1))
          : 98.0;
      store.stockoutRiskPct = Math.round(
        Math.min(96, Math.max(8, maxProb * 88 + ghostCount * 6))
      );

      let status: StoreHealth = "OPTIMAL";
      if (store.ghostRiskScore >= 75) status = "CRITICAL";
      else if (store.ghostRiskScore >= 50) status = "WARNING";
      store.status = status;
    }
  }

  /**
   * Gap 1: Peer-to-Peer Inter-Dark-Store Transfer (IDST) Engine
   * Pairs deficit dark stores with surplus peer stores for 9-14 min shuttle transfers
   */
  computeInterStoreTransfers() {
    const existingActive = new Map(
      this.interStoreTransfers
        .filter((t) => t.status === "IN_TRANSIT" || t.status === "COMPLETED")
        .map((t) => [`${t.fromStoreId}-${t.toStoreId}-${t.skuCode}`, t])
    );

    const results: InterStoreTransfer[] = [...existingActive.values()];

    for (const deficitItem of this.inventory) {
      if (deficitItem.estimatedTrueQty >= deficitItem.safetyStockQty) continue;
      // Find peer store with same SKU and surplus above 1.4x safety stock
      const donor = this.inventory.find(
        (cand) =>
          cand.skuCode === deficitItem.skuCode &&
          cand.darkStoreId !== deficitItem.darkStoreId &&
          cand.estimatedTrueQty > cand.safetyStockQty * 1.4
      );
      if (!donor) continue;

      const key = `${donor.darkStoreId}-${deficitItem.darkStoreId}-${donor.skuCode}`;
      if (existingActive.has(key)) continue;

      const surplus = Math.floor(donor.estimatedTrueQty - donor.safetyStockQty * 1.25);
      const needed = Math.max(6, deficitItem.safetyStockQty - deficitItem.estimatedTrueQty);
      const transferQty = Math.min(surplus, needed, 24);
      if (transferQty < 4) continue;

      const fromStore = this.darkStores.find((s) => s.id === donor.darkStoreId);
      const toStore = this.darkStores.find((s) => s.id === deficitItem.darkStoreId);
      const dx = (fromStore?.position3D[0] ?? 0) - (toStore?.position3D[0] ?? 0);
      const dz = (fromStore?.position3D[2] ?? 0) - (toStore?.position3D[2] ?? 0);
      const distanceKm = Number(Math.max(2.4, Math.hypot(dx, dz) * 1.25).toFixed(1));
      const etaMinutes = Math.round(6 + distanceKm * 1.4);
      const hubEta = Math.round(14 + (toStore?.distanceKm ?? 15) * 1.35);

      results.push({
        id: `idst-${donor.darkStoreId}-${deficitItem.darkStoreId}-${donor.skuCode}`,
        fromStoreId: donor.darkStoreId,
        fromStoreName: donor.darkStoreName,
        toStoreId: deficitItem.darkStoreId,
        toStoreName: deficitItem.darkStoreName,
        skuCode: donor.skuCode,
        skuName: donor.skuName,
        transferQty,
        distanceKm,
        etaMinutes,
        savedMinutesVsHub: Math.max(8, hubEta - etaMinutes),
        inTransitLocked: false,
        status: "RECOMMENDED",
      });
    }

    this.interStoreTransfers = results;
    return results;
  }

  executeInterStoreTransfer(transferId: string) {
    const tr = this.interStoreTransfers.find((t) => t.id === transferId);
    if (!tr) return null;

    const donor = this.inventory.find(
      (i) => i.darkStoreId === tr.fromStoreId && i.skuCode === tr.skuCode
    );
    const receiver = this.inventory.find(
      (i) => i.darkStoreId === tr.toStoreId && i.skuCode === tr.skuCode
    );

    if (tr.status === "RECOMMENDED") {
      tr.status = "IN_TRANSIT";
      tr.inTransitLocked = true; // Atomic lock prevents double-selling while in shuttle transit
      if (donor) {
        donor.erpBookQty = Math.max(0, donor.erpBookQty - tr.transferQty);
        donor.estimatedTrueQty = Math.max(0, donor.estimatedTrueQty - tr.transferQty);
      }
    } else if (tr.status === "IN_TRANSIT") {
      tr.status = "COMPLETED";
      tr.inTransitLocked = false;
      if (receiver) {
        receiver.erpBookQty += tr.transferQty;
        receiver.estimatedTrueQty += tr.transferQty;
        receiver.frontendLocked = false;
        receiver.pickerTimeoutCount = 0;
        receiver.riderCancelSpike = 0;
        const m = computeGhostMetrics(receiver);
        receiver.ghostProbability = m.ghostProbability;
      }
      this.recomputeStoreHealth();
    }
    return tr;
  }

  /**
   * Gap 2: Toggle Frontend ATP Soft-Lock (stops doomed consumer orders during ghost audit)
   */
  toggleFrontendLock(inventoryId: string) {
    const item = this.inventory.find((i) => i.id === inventoryId);
    if (!item) return null;
    item.frontendLocked = !item.frontendLocked;
    return item;
  }

  /**
   * Gap 3: FEFO Dynamic Markdown to clear near-expiry perishables before write-off
   */
  applyFefoMarkdown(inventoryId: string, discountPct = 25) {
    const item = this.inventory.find((i) => i.id === inventoryId);
    if (!item) return null;
    item.markdownPct = discountPct;
    // Dynamic markdown accelerates hourly velocity by ~45%
    item.hourlyDemandVelocity = Number((item.hourlyDemandVelocity * 1.45).toFixed(1));
    return item;
  }

  /**
   * Gap 4: Hyper-Local Micro-Burst Surge Simulator
   */
  triggerSurgeScenario(scenario: SurgeScenario) {
    this.activeSurge = scenario;
    const multipliers: Record<SurgeScenario, Record<string, number>> = {
      NORMAL: { DAIRY: 1, PRODUCE: 1, BEVERAGES: 1, BAKERY: 1, FROZEN: 1, ESSENTIALS: 1 },
      MONSOON_RAIN: { DAIRY: 1.35, PRODUCE: 1.2, BEVERAGES: 1.65, BAKERY: 1.5, FROZEN: 0.85, ESSENTIALS: 1.4 },
      IPL_MATCH_NIGHT: { DAIRY: 1.0, PRODUCE: 1.1, BEVERAGES: 1.9, BAKERY: 1.35, FROZEN: 1.85, ESSENTIALS: 1.25 },
      MORNING_DAIRY_RUSH: { DAIRY: 2.1, PRODUCE: 1.5, BEVERAGES: 1.3, BAKERY: 1.75, FROZEN: 0.7, ESSENTIALS: 1.1 },
    };
    const mult = multipliers[scenario];
    for (const item of this.inventory) {
      const base = Math.max(4.5, item.hourlyDemandVelocity);
      const factor = mult[item.category] ?? 1;
      item.hourlyDemandVelocity = Number(Math.min(28, Math.max(4, base * (scenario === "NORMAL" ? 0.78 : factor * 0.9))).toFixed(1));
    }
    this.runReplenishmentOptimizer(this.motherHub.dailyCrateCapacity);
    this.computeInterStoreTransfers();
    return scenario;
  }

  /**
   * Gap 5: Clear Reverse-Logistics Doorstep Return Quarantine after QA inspection
   */
  clearReturnQuarantine(inventoryId: string) {
    const item = this.inventory.find((i) => i.id === inventoryId);
    if (!item) return null;
    item.quarantineReturnQty = 0;
    const m = computeGhostMetrics(item);
    item.ghostProbability = m.ghostProbability;
    item.estimatedTrueQty = m.estimatedTrueQty;
    this.recomputeStoreHealth();
    return item;
  }

  runReplenishmentOptimizer(crateBudget = 180): ReplenishmentOrder[] {
    const candidates = this.inventory
      .map((item) => {
        const store = this.darkStores.find((s) => s.id === item.darkStoreId);
        // Volumetric CBM rack cap dampening (Gap: space-constrained dark store)
        const cbmHeadroom = store && store.rackUtilizationPct > 88 ? 0.8 : 1.0;
        const forecast4hDemand = Math.ceil(item.hourlyDemandVelocity * 4 * cbmHeadroom);
        const targetStock = forecast4hDemand + item.safetyStockQty;
        const deficit = Math.max(0, targetStock - item.estimatedTrueQty);
        const cratesNeeded = Math.max(1, Math.ceil(deficit / item.crateUnits));
        const perishBoost = item.isPerishable ? 1.28 : 1.0;
        const ghostUrgency = 1 + item.ghostProbability * 1.4;
        const priorityScore = Number(
          ((deficit * (item.unitPriceInr / 100) * perishBoost * ghostUrgency) / 4).toFixed(1)
        );
        return { item, deficit, cratesNeeded, priorityScore };
      })
      .filter((c) => c.deficit > 4)
      .sort((a, b) => b.priorityScore - a.priorityScore);

    let remainingCrates = crateBudget;
    const orders: ReplenishmentOrder[] = [];

    for (const c of candidates) {
      if (remainingCrates <= 0) break;
      const allocatedCrates = Math.min(c.cratesNeeded, remainingCrates);
      remainingCrates -= allocatedCrates;
      const store = this.darkStores.find((s) => s.id === c.item.darkStoreId);
      const etaMinutes = Math.round(14 + (store?.distanceKm ?? 15) * 1.35);

      orders.push({
        id: `rep-${c.item.id}`,
        darkStoreId: c.item.darkStoreId,
        darkStoreName: c.item.darkStoreName,
        skuCode: c.item.skuCode,
        skuName: c.item.skuName,
        recommendedQty: allocatedCrates * c.item.crateUnits,
        cratesAllocated: allocatedCrates,
        priorityScore: c.priorityScore,
        etaMinutes,
        reason:
          c.item.ghostProbability >= 0.55
            ? `Ghost drift (${Math.round(c.item.ghostProbability * 100)}%) + 4h demand cover`
            : `Safety-stock buffer rebalance (CBM-aware)`,
        status: c.priorityScore > 45 ? "DISPATCHED" : "PLANNED",
      });
    }

    this.replenishmentOrders = orders;
    this.motherHub.usedCrates = crateBudget - remainingCrates;
    return orders;
  }

  simulateGhostSpike(darkStoreId?: string) {
    const pool = darkStoreId
      ? this.inventory.filter((i) => i.darkStoreId === darkStoreId)
      : this.inventory;
    const target =
      pool.find((i) => i.ghostProbability < 0.7) ?? pool[0] ?? this.inventory[0];
    if (!target) return null;

    target.pickerTimeoutCount = Math.min(7, target.pickerTimeoutCount + 3);
    target.riderCancelSpike = Math.min(6, target.riderCancelSpike + 2);
    target.zeroSaleMinutes = Math.min(90, target.zeroSaleMinutes + 32);
    const updated = computeGhostMetrics(target);
    target.ghostProbability = updated.ghostProbability;
    target.estimatedTrueQty = updated.estimatedTrueQty;
    if (target.ghostProbability >= 0.72) {
      target.frontendLocked = true; // Auto-freeze ATP on high ghost probability
    }

    this.recomputeStoreHealth();
    this.runReplenishmentOptimizer(this.motherHub.dailyCrateCapacity);
    this.computeInterStoreTransfers();
    return target;
  }

  resolveGhostAlert(inventoryId: string) {
    const item = this.inventory.find((i) => i.id === inventoryId);
    if (!item) return null;

    item.erpBookQty = item.estimatedTrueQty;
    item.pickerTimeoutCount = 0;
    item.riderCancelSpike = 0;
    item.zeroSaleMinutes = 4;
    item.quarantineReturnQty = 0;
    item.frontendLocked = false;
    item.lastVerifiedAgoMin = 0;
    const updated = computeGhostMetrics(item);
    item.ghostProbability = updated.ghostProbability;
    item.estimatedTrueQty = updated.estimatedTrueQty;

    this.recomputeStoreHealth();
    this.runReplenishmentOptimizer(this.motherHub.dailyCrateCapacity);
    this.computeInterStoreTransfers();
    return item;
  }

  dispatchOrder(orderId: string) {
    const order = this.replenishmentOrders.find((o) => o.id === orderId);
    if (!order) return null;
    order.status = order.status === "PLANNED" ? "DISPATCHED" : "DELIVERED";

    if (order.status === "DELIVERED") {
      const inv = this.inventory.find(
        (i) => i.darkStoreId === order.darkStoreId && i.skuCode === order.skuCode
      );
      if (inv) {
        inv.erpBookQty += order.recommendedQty;
        inv.estimatedTrueQty += order.recommendedQty;
        inv.pickerTimeoutCount = 0;
        inv.riderCancelSpike = 0;
        inv.zeroSaleMinutes = 2;
        inv.frontendLocked = false;
        const m = computeGhostMetrics(inv);
        inv.ghostProbability = m.ghostProbability;
      }
      this.recomputeStoreHealth();
      this.computeInterStoreTransfers();
    }
    return order;
  }

  recordSecurityAudit(event: SecurityAuditEvent) {
    this.securityAuditLogs.unshift(event);
    if (this.securityAuditLogs.length > 25) {
      this.securityAuditLogs.pop();
    }
  }

  getGhostAlerts(): GhostAlert[] {
    return this.inventory
      .filter((i) => i.ghostProbability >= 0.5)
      .sort((a, b) => b.ghostProbability - a.ghostProbability)
      .map((i) => {
        const ghostUnits = Math.max(0, i.erpBookQty - i.estimatedTrueQty);
        const m = computeGhostMetrics(i);
        return {
          id: `alert-${i.id}`,
          inventoryId: i.id,
          darkStoreId: i.darkStoreId,
          darkStoreName: i.darkStoreName,
          skuCode: i.skuCode,
          skuName: i.skuName,
          erpBookQty: i.erpBookQty,
          estimatedTrueQty: i.estimatedTrueQty,
          ghostUnits,
          ghostProbability: i.ghostProbability,
          revenueAtRiskInr: ghostUnits * i.unitPriceInr,
          primarySignal: m.primarySignal,
          frontendLocked: i.frontendLocked,
          quarantineReturnQty: i.quarantineReturnQty,
          signals: {
            pickerTimeouts: i.pickerTimeoutCount,
            riderCancelBurst: i.riderCancelSpike,
            velocityDropPct: Math.min(98, Math.round(i.ghostProbability * 92)),
          },
          status: "OPEN",
          detectedAt: new Date(Date.now() - i.zeroSaleMinutes * 60_000).toISOString(),
        };
      });
  }

  getFefoAlerts(): FefoAlert[] {
    return this.inventory
      .filter((i) => i.isPerishable && i.expiryHoursRemaining <= 24 && i.estimatedTrueQty > 0)
      .sort((a, b) => a.expiryHoursRemaining - b.expiryHoursRemaining)
      .map((i) => ({
        inventoryId: i.id,
        darkStoreId: i.darkStoreId,
        darkStoreName: i.darkStoreName,
        skuCode: i.skuCode,
        skuName: i.skuName,
        batchCode: i.batchCode,
        qtyAtRisk: i.estimatedTrueQty,
        expiryHoursRemaining: i.expiryHoursRemaining,
        markdownPct: i.markdownPct,
        recommendedAction:
          i.markdownPct > 0
            ? `${i.markdownPct}% Flash Markdown Live (+45% clearance velocity)`
            : i.expiryHoursRemaining <= 10
            ? "Apply 30% Flash Markdown + HHD FEFO Priority Pick"
            : "Apply 20% Markdown or Peer IDST to High-Velocity Pod",
        valueAtRiskInr: i.estimatedTrueQty * i.unitPriceInr,
      }));
  }

  getSnapshot(): NetworkSnapshot {
    const ghostAlerts = this.getGhostAlerts();
    const fefoAlerts = this.getFefoAlerts();
    const totalGhostUnitsDetected = ghostAlerts.reduce((s, a) => s + a.ghostUnits, 0);
    const revenueProtectedInr = ghostAlerts.reduce((s, a) => s + a.revenueAtRiskInr, 0);
    const avgFillRatePct = Number(
      (
        this.darkStores.reduce((s, d) => s + d.fillRatePct, 0) /
        Math.max(1, this.darkStores.length)
      ).toFixed(1)
    );
    const activeReplenishmentCrates = this.replenishmentOrders.reduce(
      (s, o) => s + o.cratesAllocated,
      0
    );
    const securityBlocksCount = this.securityAuditLogs.filter(
      (l) => l.eventType === "BLOCK_INJECTION" || l.eventType === "BLOCK_RATE_LIMIT"
    ).length;

    return {
      activeSurge: this.activeSurge,
      motherHub: this.motherHub,
      darkStores: this.darkStores,
      inventory: this.inventory,
      ghostAlerts,
      replenishmentOrders: this.replenishmentOrders,
      interStoreTransfers: this.interStoreTransfers,
      fefoAlerts,
      securityAuditLogs: this.securityAuditLogs,
      kpis: {
        totalGhostUnitsDetected,
        revenueProtectedInr,
        avgFillRatePct,
        activeReplenishmentCrates,
        slaCompliancePct: Number(Math.min(99.6, avgFillRatePct + 4.2).toFixed(1)),
        securityBlocksCount,
        frozenSkusCount: this.inventory.filter((i) => i.frontendLocked).length,
        quarantinedUnitsCount: this.inventory.reduce((s, i) => s + i.quarantineReturnQty, 0),
        activeIdstCount: this.interStoreTransfers.filter((t) => t.status !== "COMPLETED").length,
        expiryValueAtRiskInr: fefoAlerts.reduce((s, f) => s + f.valueAtRiskInr, 0),
      },
    };
  }
}

const globalForDarkSync = globalThis as unknown as {
  darkSyncStore?: DarkSyncStore;
};

export const darkSyncStore =
  globalForDarkSync.darkSyncStore ?? (globalForDarkSync.darkSyncStore = new DarkSyncStore());
