-- ============================================================
-- Phase 3a — RLS Policy Updates
-- Run in Supabase SQL Editor AFTER phase2 schema is in place
-- ============================================================

-- ── bookings: add admin SELECT + UPDATE ─────────────────────
DROP POLICY IF EXISTS "Admin can read bookings"  ON bookings;
DROP POLICY IF EXISTS "Admin can update bookings" ON bookings;

CREATE POLICY "Admin can read bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admin can update bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ── patients: add admin SELECT + UPDATE ─────────────────────
DROP POLICY IF EXISTS "Admin can read patients"  ON patients;
DROP POLICY IF EXISTS "Admin can update patients" ON patients;

CREATE POLICY "Admin can read patients"
  ON patients FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admin can update patients"
  ON patients FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- ── clinic_settings: admin can UPDATE too ───────────────────
DROP POLICY IF EXISTS "Admin can update clinic_settings" ON clinic_settings;

CREATE POLICY "Admin can update clinic_settings"
  ON clinic_settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- NOTE: anon INSERT policies on bookings and patients
-- (from phase2 schema.sql) remain untouched — public booking form
-- continues to work. get_booked_slots and upsert_patient RPCs
-- use SECURITY DEFINER so they are also unaffected.
