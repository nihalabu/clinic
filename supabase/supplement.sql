-- ============================================================
-- Phase 2 — Supplemental SQL (run after schema.sql)
-- Adds upsert_patient RPC to safely handle repeat patients
-- ============================================================

-- upsert_patient: inserts a new patient or updates name if phone exists.
-- Returns the patient's uuid. Runs as SECURITY DEFINER to bypass RLS.
CREATE OR REPLACE FUNCTION upsert_patient(p_name text, p_phone text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_patient_id uuid;
BEGIN
  INSERT INTO patients (name, phone)
  VALUES (p_name, p_phone)
  ON CONFLICT (phone) DO UPDATE SET name = EXCLUDED.name
  RETURNING id INTO v_patient_id;

  RETURN v_patient_id;
END;
$$;

-- Grant public execute to the anon role
GRANT EXECUTE ON FUNCTION upsert_patient(text, text) TO anon;
