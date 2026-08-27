-- ============================================================
-- Phase 3b — Schema Update
-- Run in Supabase SQL Editor
-- ============================================================

-- ── 1. Add cancellation_reason to bookings ──────────────────
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS cancellation_reason text;

-- ── 2. remarks table ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS remarks (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid        NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  note       text        NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ── 3. Enable RLS on remarks ────────────────────────────────
ALTER TABLE remarks ENABLE ROW LEVEL SECURITY;

-- ── 4. RLS Policies for remarks (authenticated only) ────────
DROP POLICY IF EXISTS "Admin can read remarks"  ON remarks;
DROP POLICY IF EXISTS "Admin can insert remarks" ON remarks;
DROP POLICY IF EXISTS "Admin can update remarks" ON remarks;

CREATE POLICY "Admin can read remarks"
  ON remarks FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admin can insert remarks"
  ON remarks FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admin can update remarks"
  ON remarks FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- No public access to remarks at all (anon has zero policies).
