-- ============================================================
-- Phase 3c — Schema Update (Final Clean Version)
-- Run in Supabase SQL Editor
-- ============================================================

-- ── 1. Add visit_status to bookings (pending or visited) ────
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS visit_status text NOT NULL DEFAULT 'pending';

-- Reset any existing 'no_show' rows if present
UPDATE bookings SET visit_status = 'pending' WHERE visit_status = 'no_show';

ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_visit_status_check;
ALTER TABLE bookings ADD CONSTRAINT bookings_visit_status_check
  CHECK (visit_status IN ('pending', 'visited'));

-- ── 2. Add booking_id to remarks ────────────────────────────
ALTER TABLE remarks
  ADD COLUMN IF NOT EXISTS booking_id uuid REFERENCES bookings(id) ON DELETE SET NULL;

-- ── 3. Allow cancelled slots to be re-booked online ─────────
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_date_time_slot_key;

CREATE UNIQUE INDEX IF NOT EXISTS bookings_active_slot_idx
  ON bookings (date, time_slot)
  WHERE status != 'cancelled';
