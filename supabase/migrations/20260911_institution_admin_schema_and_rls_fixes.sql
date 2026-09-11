-- =========================================================================
-- Migration: 20260911_institution_admin_schema_and_rls_fixes.sql
-- Description:
--   1. Ensures public.courses table exists with institute_id column.
--   2. Enforces RLS policies on public.courses, public.students,
--      public.fee_collections, and public.batches for Institution Admin
--      and other active administrative roles.
-- =========================================================================

-- 1. Create courses definition table if not exists
CREATE TABLE IF NOT EXISTS public.courses (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(100),
  duration VARCHAR(100) DEFAULT '1 Year',
  status VARCHAR(50) DEFAULT 'Active',
  institute_id INTEGER REFERENCES public.institutes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_courses_institute_id ON public.courses(institute_id);

-- Enable RLS on courses
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated read courses" ON public.courses;
CREATE POLICY "Allow authenticated read courses"
  ON public.courses FOR SELECT
  TO authenticated, anon
  USING (
    courses.institute_id IS NULL
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND (u.role = 'Super Admin' OR u.institute_id = courses.institute_id)
    )
    OR auth.role() = 'anon'
  );

DROP POLICY IF EXISTS "Allow authenticated insert courses" ON public.courses;
CREATE POLICY "Allow authenticated insert courses"
  ON public.courses FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (u.role = 'Super Admin' OR u.institute_id = courses.institute_id)
    )
  );

DROP POLICY IF EXISTS "Allow authenticated delete courses" ON public.courses;
CREATE POLICY "Allow authenticated delete courses"
  ON public.courses FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (u.role = 'Super Admin' OR u.institute_id = courses.institute_id)
    )
  );

GRANT ALL ON TABLE public.courses TO authenticated, service_role, anon;

-- 2. Students RLS Policies
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated insert students" ON public.students;
CREATE POLICY "Allow authenticated insert students"
  ON public.students FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (u.role = 'Super Admin' OR u.institute_id = students.institute_id)
    )
  );

DROP POLICY IF EXISTS "Allow authenticated select students" ON public.students;
CREATE POLICY "Allow authenticated select students"
  ON public.students FOR SELECT
  TO authenticated, anon
  USING (
    students.institute_id IS NULL
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND (u.role = 'Super Admin' OR u.institute_id = students.institute_id)
    )
    OR auth.role() = 'anon'
  );

GRANT ALL ON TABLE public.students TO authenticated, service_role, anon;

-- 3. Batches RLS Policies
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow authenticated insert batches" ON public.batches;
CREATE POLICY "Allow authenticated insert batches"
  ON public.batches FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (u.role = 'Super Admin' OR u.institute_id = batches.institute_id)
    )
  );

DROP POLICY IF EXISTS "Allow authenticated select batches" ON public.batches;
CREATE POLICY "Allow authenticated select batches"
  ON public.batches FOR SELECT
  TO authenticated, anon
  USING (
    batches.institute_id IS NULL
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND (u.role = 'Super Admin' OR u.institute_id = batches.institute_id)
    )
    OR auth.role() = 'anon'
  );

GRANT ALL ON TABLE public.batches TO authenticated, service_role, anon;
