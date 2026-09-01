-- =========================================================================
-- EduCRM: Institutes Table Migration
-- Apply this in your Supabase SQL Editor (Dashboard > SQL Editor > New Query)
-- =========================================================================

-- 1. Add missing columns to the institutes table
ALTER TABLE public.institutes
  ADD COLUMN IF NOT EXISTS website     TEXT,
  ADD COLUMN IF NOT EXISTS country     VARCHAR(100) DEFAULT 'India',
  ADD COLUMN IF NOT EXISTS state       VARCHAR(100),
  ADD COLUMN IF NOT EXISTS city        VARCHAR(100),
  ADD COLUMN IF NOT EXISTS pincode     VARCHAR(20),
  ADD COLUMN IF NOT EXISTS logo_url    TEXT,
  ADD COLUMN IF NOT EXISTS students    INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS users_count INTEGER DEFAULT 0;

-- 2. Drop the old status constraint (excludes 'Inactive') and add an updated one
ALTER TABLE public.institutes
  DROP CONSTRAINT IF EXISTS institutes_status_check;

ALTER TABLE public.institutes
  ADD CONSTRAINT institutes_status_check
    CHECK (status IN ('Active', 'Inactive', 'Pending', 'Suspended', 'Trial'));

-- 3. NOTE: Create the Supabase Storage bucket manually in the dashboard:
--   Storage > New Bucket > Name: institute-logos > Public: YES

-- 4. Verify the changes
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name   = 'institutes'
ORDER BY ordinal_position;
