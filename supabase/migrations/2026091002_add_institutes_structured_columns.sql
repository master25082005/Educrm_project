-- Migration: Add structured location, website, and effective_date columns to public.institutes

ALTER TABLE public.institutes
  ADD COLUMN IF NOT EXISTS website TEXT,
  ADD COLUMN IF NOT EXISTS country TEXT,
  ADD COLUMN IF NOT EXISTS state TEXT,
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS pincode TEXT,
  ADD COLUMN IF NOT EXISTS effective_date DATE DEFAULT CURRENT_DATE;

NOTIFY pgrst, 'reload schema';
