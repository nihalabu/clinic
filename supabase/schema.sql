-- ============================================================
-- Dr. Shadiya's Dental Clinic — Supabase Schema (Phase 2)
-- Run this entire file once in Supabase SQL Editor
-- ============================================================

-- ── 1. clinic_settings ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS clinic_settings (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_duration_minutes integer   NOT NULL DEFAULT 30,
  working_hours_start   time      NOT NULL DEFAULT '09:00',
  working_hours_end     time      NOT NULL DEFAULT '18:00',
  -- 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat (0=Sun excluded)
  working_days          integer[] NOT NULL DEFAULT '{1,2,3,4,5,6}'
);

-- Insert the one default row (skip if already exists)
INSERT INTO clinic_settings (slot_duration_minutes, working_hours_start, working_hours_end, working_days)
SELECT 30, '09:00', '18:00', '{1,2,3,4,5,6}'
WHERE NOT EXISTS (SELECT 1 FROM clinic_settings);

-- ── 2. patients ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS patients (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text        NOT NULL,
  phone      text        NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ── 3. bookings ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid        NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  date       date        NOT NULL,
  time_slot  time        NOT NULL,
  reason     text,
  source     text        NOT NULL DEFAULT 'online'
               CHECK (source IN ('online', 'phone', 'walk-in')),
  status     text        NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  -- Prevent double-booking the same slot
  UNIQUE (date, time_slot)
);

-- ── 4. Enable Row Level Security ────────────────────────────
ALTER TABLE clinic_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients        ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings        ENABLE ROW LEVEL SECURITY;

-- ── 5. RLS Policies ─────────────────────────────────────────

-- clinic_settings: anyone can read (no personal data here)
CREATE POLICY "Public can read clinic_settings"
  ON clinic_settings FOR SELECT
  USING (true);

-- patients: public insert only (no read/update/delete)
CREATE POLICY "Public can insert patients"
  ON patients FOR INSERT
  WITH CHECK (true);

-- bookings: public insert only (no read/update/delete)
CREATE POLICY "Public can insert bookings"
  ON bookings FOR INSERT
  WITH CHECK (true);

-- ── 6. RPC: get_booked_slots ─────────────────────────────────
-- Returns only time_slot values for a given date (no personal data).
-- Uses SECURITY DEFINER to bypass RLS internally, but exposes nothing sensitive.
CREATE OR REPLACE FUNCTION get_booked_slots(booking_date date)
RETURNS TABLE(time_slot time)
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT b.time_slot
  FROM   bookings b
  WHERE  b.date   = booking_date
  AND    b.status != 'cancelled';
$$;

-- Grant public execute on the function
GRANT EXECUTE ON FUNCTION get_booked_slots(date) TO anon;
