export type StoreHealth = "OPTIMAL" | "WARNING" | "CRITICAL";

export type SkuCategory =
  | "DAIRY"
  | "PRODUCE"
  | "BEVERAGES"
  | "BAKERY"
  | "FROZEN"
  | "ESSENTIALS";

export type SurgeScenario = "NORMAL" | "MONSOON_RAIN" | "IPL_MATCH_NIGHT" | "MORNING_DAIRY_RUSH";

export interface MotherHub {
  id: string;
  code: string;
  name: string;
  city: string;
  dailyCrateCapacity: number;
  usedCrates: number;
  activeTrucks: number;
  position3D: [number, number, number];
}

export interface DarkStore {
  id: string;
  code: string;
  name: string;
  zone: string;
  slaMinutes: number;
  status: StoreHealth;
  ghostRiskScore: number; // 0 - 100
  activeGhostSkus: number;
  fillRatePct: number;
  stockoutRiskPct: number;
  rackUtilizationPct: number; // Volumetric CBM cap (Gap: space-constrained MFC)
  position3D: [number, number, number];
  distanceKm: number;
}

export interface InventoryItem {
  id: string;
  darkStoreId: string;
  darkStoreName: string;
  skuCode: string;
  skuName: string;
  category: SkuCategory;
  unitPriceInr: number;
  crateUnits: number;
  isPerishable: boolean;
  erpBookQty: number;
  estimatedTrueQty: number;
  safetyStockQty: number;
  hourlyDemandVelocity: number;
  pickerTimeoutCount: number;
  riderCancelSpike: number;
  zeroSaleMinutes: number;
  ghostProbability: number; // 0 - 1
  lastVerifiedAgoMin: number;
  // Gap-closing fields
  frontendLocked: boolean; // Auto-freeze ATP on consumer app
  quarantineReturnQty: number; // Reverse-logistics doorstep return buffer
  batchCode: string; // FEFO lot tracking
  expiryHoursRemaining: number; // FEFO remaining shelf life
  markdownPct: number; // Dynamic near-expiry discount
}

export interface GhostAlert {
  id: string;
  inventoryId: string;
  darkStoreId: string;
  darkStoreName: string;
  skuCode: string;
  skuName: string;
  erpBookQty: number;
  estimatedTrueQty: number;
  ghostUnits: number;
  ghostProbability: number;
  revenueAtRiskInr: number;
  primarySignal: string;
  frontendLocked: boolean;
  quarantineReturnQty: number;
  signals: {
    pickerTimeouts: number;
    riderCancelBurst: number;
    velocityDropPct: number;
  };
  status: "OPEN" | "AUDITING" | "RESOLVED";
  detectedAt: string;
}

export interface ReplenishmentOrder {
  id: string;
  darkStoreId: string;
  darkStoreName: string;
  skuCode: string;
  skuName: string;
  recommendedQty: number;
  cratesAllocated: number;
  priorityScore: number;
  etaMinutes: number;
  reason: string;
  status: "PLANNED" | "DISPATCHED" | "DELIVERED";
}

export interface InterStoreTransfer {
  id: string;
  fromStoreId: string;
  fromStoreName: string;
  toStoreId: string;
  toStoreName: string;
  skuCode: string;
  skuName: string;
  transferQty: number;
  distanceKm: number;
  etaMinutes: number;
  savedMinutesVsHub: number;
  inTransitLocked: boolean;
  status: "RECOMMENDED" | "IN_TRANSIT" | "COMPLETED";
}

export interface FefoAlert {
  inventoryId: string;
  darkStoreId: string;
  darkStoreName: string;
  skuCode: string;
  skuName: string;
  batchCode: string;
  qtyAtRisk: number;
  expiryHoursRemaining: number;
  markdownPct: number;
  recommendedAction: string;
  valueAtRiskInr: number;
}

export interface SecurityAuditEvent {
  id: string;
  timestamp: string;
  eventType:
    | "ALLOW"
    | "BLOCK_INJECTION"
    | "BLOCK_RATE_LIMIT"
    | "PII_SCRUBBED"
    | "VALIDATION_ERROR";
  ruleTriggered: string;
  summary: string;
}

export interface NetworkSnapshot {
  activeSurge: SurgeScenario;
  motherHub: MotherHub;
  darkStores: DarkStore[];
  inventory: InventoryItem[];
  ghostAlerts: GhostAlert[];
  replenishmentOrders: ReplenishmentOrder[];
  interStoreTransfers: InterStoreTransfer[];
  fefoAlerts: FefoAlert[];
  securityAuditLogs: SecurityAuditEvent[];
  kpis: {
    totalGhostUnitsDetected: number;
    revenueProtectedInr: number;
    avgFillRatePct: number;
    activeReplenishmentCrates: number;
    slaCompliancePct: number;
    securityBlocksCount: number;
    frozenSkusCount: number;
    quarantinedUnitsCount: number;
    activeIdstCount: number;
    expiryValueAtRiskInr: number;
  };
}
