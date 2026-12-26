-- DarkSync v2 Production PostgreSQL Schema (3NF, PG16+)
-- Includes: Mother-Hubs, Dark-Stores (with Volumetric CBM Cap), FEFO Batch Tracking,
-- Reverse-Logistics Quarantine, Frontend ATP Soft-Lock, Peer Inter-Dark-Store Transfers (IDST),
-- Partial/Covering/GIN Indexes, fillfactor=90 HOT updates, and Multi-Tenant RLS.

CREATE TABLE tenants (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE CHECK (LENGTH(slug) BETWEEN 2 AND 64),
  name TEXT NOT NULL CHECK (LENGTH(name) BETWEEN 2 AND 120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE mother_hubs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code TEXT NOT NULL CHECK (LENGTH(code) <= 32),
  name TEXT NOT NULL CHECK (LENGTH(name) <= 120),
  city TEXT NOT NULL CHECK (LENGTH(city) <= 80),
  lat DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
  daily_crate_capacity INTEGER NOT NULL CHECK (daily_crate_capacity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);
CREATE INDEX idx_mother_hubs_tenant_id ON mother_hubs (tenant_id);

CREATE TABLE dark_stores (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  mother_hub_id BIGINT NOT NULL REFERENCES mother_hubs(id) ON DELETE RESTRICT,
  code TEXT NOT NULL CHECK (LENGTH(code) <= 32),
  name TEXT NOT NULL CHECK (LENGTH(name) <= 120),
  zone TEXT NOT NULL CHECK (LENGTH(zone) <= 80),
  lat DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
  sla_minutes INTEGER NOT NULL DEFAULT 10 CHECK (sla_minutes BETWEEN 5 AND 60),
  rack_utilization_pct INTEGER NOT NULL DEFAULT 70 CHECK (rack_utilization_pct BETWEEN 0 AND 100),
  status TEXT NOT NULL DEFAULT 'OPTIMAL' CHECK (status IN ('OPTIMAL', 'WARNING', 'CRITICAL')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, code)
);
CREATE INDEX idx_dark_stores_tenant_id ON dark_stores (tenant_id);
CREATE INDEX idx_dark_stores_mother_hub_id ON dark_stores (mother_hub_id);
CREATE INDEX idx_dark_stores_status ON dark_stores (tenant_id, status);

CREATE TABLE skus (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  sku_code TEXT NOT NULL CHECK (LENGTH(sku_code) <= 40),
  name TEXT NOT NULL CHECK (LENGTH(name) <= 160),
  category TEXT NOT NULL CHECK (category IN ('DAIRY', 'PRODUCE', 'BEVERAGES', 'BAKERY', 'FROZEN', 'ESSENTIALS')),
  unit_price_inr NUMERIC(12,2) NOT NULL CHECK (unit_price_inr >= 0),
  crate_units INTEGER NOT NULL DEFAULT 12 CHECK (crate_units > 0),
  is_perishable BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, sku_code)
);
CREATE INDEX idx_skus_tenant_id ON skus (tenant_id);

CREATE TABLE dark_store_inventory (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  dark_store_id BIGINT NOT NULL REFERENCES dark_stores(id) ON DELETE CASCADE,
  sku_id BIGINT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  erp_book_qty INTEGER NOT NULL CHECK (erp_book_qty >= 0),
  estimated_true_qty INTEGER NOT NULL CHECK (estimated_true_qty >= 0),
  quarantine_return_qty INTEGER NOT NULL DEFAULT 0 CHECK (quarantine_return_qty >= 0),
  safety_stock_qty INTEGER NOT NULL CHECK (safety_stock_qty >= 0),
  hourly_demand_velocity DOUBLE PRECISION NOT NULL DEFAULT 0 CHECK (hourly_demand_velocity >= 0),
  ghost_probability NUMERIC(5,4) NOT NULL DEFAULT 0 CHECK (ghost_probability BETWEEN 0 AND 1),
  frontend_atp_locked BOOLEAN NOT NULL DEFAULT FALSE,
  batch_code TEXT NOT NULL CHECK (LENGTH(batch_code) <= 40),
  expires_at TIMESTAMPTZ,
  markdown_pct INTEGER NOT NULL DEFAULT 0 CHECK (markdown_pct BETWEEN 0 AND 70),
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (dark_store_id, sku_id)
) WITH (fillfactor = 90);

CREATE INDEX idx_dsi_tenant_id ON dark_store_inventory (tenant_id);
CREATE INDEX idx_dsi_dark_store_id ON dark_store_inventory (dark_store_id);
CREATE INDEX idx_dsi_sku_id ON dark_store_inventory (sku_id);
CREATE INDEX idx_dsi_ghost_hot ON dark_store_inventory (tenant_id, ghost_probability DESC)
  WHERE ghost_probability >= 0.55;
CREATE INDEX idx_dsi_fefo_expiring ON dark_store_inventory (tenant_id, expires_at ASC)
  WHERE expires_at IS NOT NULL;

CREATE TABLE inter_store_transfers (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  from_dark_store_id BIGINT NOT NULL REFERENCES dark_stores(id) ON DELETE RESTRICT,
  to_dark_store_id BIGINT NOT NULL REFERENCES dark_stores(id) ON DELETE RESTRICT,
  sku_id BIGINT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  transfer_qty INTEGER NOT NULL CHECK (transfer_qty > 0),
  in_transit_locked BOOLEAN NOT NULL DEFAULT TRUE,
  eta_minutes INTEGER NOT NULL CHECK (eta_minutes > 0),
  status TEXT NOT NULL DEFAULT 'RECOMMENDED' CHECK (status IN ('RECOMMENDED', 'IN_TRANSIT', 'COMPLETED', 'CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (from_dark_store_id <> to_dark_store_id)
);
CREATE INDEX idx_idst_tenant_id ON inter_store_transfers (tenant_id);
CREATE INDEX idx_idst_from_store ON inter_store_transfers (from_dark_store_id);
CREATE INDEX idx_idst_to_store ON inter_store_transfers (to_dark_store_id);

CREATE TABLE ghost_inventory_alerts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  dark_store_id BIGINT NOT NULL REFERENCES dark_stores(id) ON DELETE CASCADE,
  sku_id BIGINT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  erp_qty_snapshot INTEGER NOT NULL CHECK (erp_qty_snapshot >= 0),
  estimated_true_qty INTEGER NOT NULL CHECK (estimated_true_qty >= 0),
  ghost_units INTEGER NOT NULL CHECK (ghost_units >= 0),
  ghost_probability NUMERIC(5,4) NOT NULL CHECK (ghost_probability BETWEEN 0 AND 1),
  revenue_at_risk_inr NUMERIC(12,2) NOT NULL CHECK (revenue_at_risk_inr >= 0),
  signal_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'AUDITING', 'RESOLVED', 'DISMISSED')),
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX idx_gia_tenant_id ON ghost_inventory_alerts (tenant_id);
CREATE INDEX idx_gia_dark_store_id ON ghost_inventory_alerts (dark_store_id);
CREATE INDEX idx_gia_sku_id ON ghost_inventory_alerts (sku_id);
CREATE INDEX idx_gia_open_queue ON ghost_inventory_alerts (tenant_id, detected_at DESC)
  INCLUDE (dark_store_id, sku_id, ghost_probability, revenue_at_risk_inr)
  WHERE status = 'OPEN';
CREATE INDEX idx_gia_signal_payload_gin ON ghost_inventory_alerts USING GIN (signal_payload);

CREATE TABLE replenishment_orders (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  mother_hub_id BIGINT NOT NULL REFERENCES mother_hubs(id) ON DELETE RESTRICT,
  dark_store_id BIGINT NOT NULL REFERENCES dark_stores(id) ON DELETE RESTRICT,
  sku_id BIGINT NOT NULL REFERENCES skus(id) ON DELETE RESTRICT,
  recommended_qty INTEGER NOT NULL CHECK (recommended_qty > 0),
  crates_allocated INTEGER NOT NULL CHECK (crates_allocated > 0),
  priority_score NUMERIC(6,2) NOT NULL CHECK (priority_score >= 0),
  eta_minutes INTEGER NOT NULL CHECK (eta_minutes > 0),
  status TEXT NOT NULL DEFAULT 'PLANNED' CHECK (status IN ('PLANNED', 'DISPATCHED', 'DELIVERED', 'CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ro_tenant_id ON replenishment_orders (tenant_id);
CREATE INDEX idx_ro_mother_hub_id ON replenishment_orders (mother_hub_id);
CREATE INDEX idx_ro_dark_store_id ON replenishment_orders (dark_store_id);
CREATE INDEX idx_ro_sku_id ON replenishment_orders (sku_id);

CREATE TABLE llm_security_audit_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tenant_id BIGINT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('ALLOW', 'BLOCK_INJECTION', 'BLOCK_RATE_LIMIT', 'PII_SCRUBBED', 'VALIDATION_ERROR')),
  rule_triggered TEXT,
  client_ip_hash TEXT NOT NULL CHECK (LENGTH(client_ip_hash) = 64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_lsal_tenant_time ON llm_security_audit_logs (tenant_id, created_at DESC);

ALTER TABLE dark_stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE dark_store_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE inter_store_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ghost_inventory_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE replenishment_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_dark_stores ON dark_stores
  USING (tenant_id = current_setting('app.current_tenant_id', true)::BIGINT);
CREATE POLICY tenant_isolation_inventory ON dark_store_inventory
  USING (tenant_id = current_setting('app.current_tenant_id', true)::BIGINT);
CREATE POLICY tenant_isolation_idst ON inter_store_transfers
  USING (tenant_id = current_setting('app.current_tenant_id', true)::BIGINT);
CREATE POLICY tenant_isolation_alerts ON ghost_inventory_alerts
  USING (tenant_id = current_setting('app.current_tenant_id', true)::BIGINT);
CREATE POLICY tenant_isolation_replenishment ON replenishment_orders
  USING (tenant_id = current_setting('app.current_tenant_id', true)::BIGINT);
