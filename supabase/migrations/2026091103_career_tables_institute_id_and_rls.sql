-- Migration: 2026091103_career_tables_institute_id_and_rls.sql
-- Adds institute_id and missing column fields to internships and placements,
-- and configures tenant isolated RLS policies.

-- 1. Internships schema update
ALTER TABLE public.internships ADD COLUMN IF NOT EXISTS institute_id INTEGER REFERENCES public.institutes(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS idx_internships_institute_id ON public.internships(institute_id);

ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated read internships" ON public.internships;
CREATE POLICY "Allow authenticated read internships"
  ON public.internships FOR SELECT
  TO authenticated, anon
  USING (
    internships.institute_id IS NULL
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND (u.role = 'Super Admin' OR u.institute_id = internships.institute_id)
    )
    OR auth.role() = 'anon'
  );

DROP POLICY IF EXISTS "Allow authenticated write internships" ON public.internships;
CREATE POLICY "Allow authenticated write internships"
  ON public.internships FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (u.role = 'Super Admin' OR u.institute_id = internships.institute_id)
    )
  );

GRANT ALL ON TABLE public.internships TO authenticated, service_role, anon;

-- 2. Placements schema update
ALTER TABLE public.placements ADD COLUMN IF NOT EXISTS institute_id INTEGER REFERENCES public.institutes(id) ON DELETE CASCADE;
ALTER TABLE public.placements ADD COLUMN IF NOT EXISTS company_name VARCHAR(255);
ALTER TABLE public.placements ADD COLUMN IF NOT EXISTS job_role VARCHAR(255);
ALTER TABLE public.placements ADD COLUMN IF NOT EXISTS package VARCHAR(100);
ALTER TABLE public.placements ADD COLUMN IF NOT EXISTS package_lpa VARCHAR(100);
ALTER TABLE public.placements ADD COLUMN IF NOT EXISTS last_date_apply VARCHAR(100);
ALTER TABLE public.placements ADD COLUMN IF NOT EXISTS drive_date VARCHAR(100);
ALTER TABLE public.placements ADD COLUMN IF NOT EXISTS eligible_students INTEGER DEFAULT 0;
ALTER TABLE public.placements ADD COLUMN IF NOT EXISTS placed_students INTEGER DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_placements_institute_id ON public.placements(institute_id);

ALTER TABLE public.placements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated read placements" ON public.placements;
CREATE POLICY "Allow authenticated read placements"
  ON public.placements FOR SELECT
  TO authenticated, anon
  USING (
    placements.institute_id IS NULL
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND (u.role = 'Super Admin' OR u.institute_id = placements.institute_id)
    )
    OR auth.role() = 'anon'
  );

DROP POLICY IF EXISTS "Allow authenticated write placements" ON public.placements;
CREATE POLICY "Allow authenticated write placements"
  ON public.placements FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (u.role = 'Super Admin' OR u.institute_id = placements.institute_id)
    )
  );

GRANT ALL ON TABLE public.placements TO authenticated, service_role, anon;
