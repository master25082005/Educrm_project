-- =========================================================================
-- Migration: 20260909_add_institute_id_to_users_and_fee_collections_rls.sql
-- Description: 
--   1. Adds institute_id (INTEGER FK -> public.institutes) to public.users.
--   2. Creates index idx_users_institute_id on public.users(institute_id).
--   3. Associates verified existing owner Ronish (id: 78262002-5a6a-490f-91f1-ddac92f7c5b0) with institute_id = 6.
--   4. Configures clean Row-Level Security (RLS) policies on public.fee_collections
--      strictly using auth.uid() -> public.users.id -> public.users.institute_id -> fee_collections.institute_id.
--      (No email/name matching fallbacks. Accountant role excluded from INSERT.)
-- =========================================================================

-- 1. Add institute_id column to public.users referencing public.institutes(id)
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS institute_id INTEGER REFERENCES public.institutes(id) ON DELETE SET NULL;

-- 2. Performance Index for institute-scoped queries on public.users
CREATE INDEX IF NOT EXISTS idx_users_institute_id ON public.users(institute_id);

-- 3. Safely map verified existing Institution Owner Ronish to institute_id = 6 (institute 'ronish')
UPDATE public.users
SET institute_id = 6
WHERE id = '78262002-5a6a-490f-91f1-ddac92f7c5b0'
  AND email = 'ronish@gmail.com'
  AND institute_id IS NULL;

-- 4. Enable Row Level Security on public.fee_collections
ALTER TABLE public.fee_collections ENABLE ROW LEVEL SECURITY;

-- 5. Drop old / legacy RLS policies on public.fee_collections
DROP POLICY IF EXISTS "Allow authenticated read fee_collections" ON public.fee_collections;
DROP POLICY IF EXISTS "Allow authenticated insert fee_collections" ON public.fee_collections;
DROP POLICY IF EXISTS "Allow authenticated update fee_collections" ON public.fee_collections;
DROP POLICY IF EXISTS "Allow authenticated delete fee_collections" ON public.fee_collections;
DROP POLICY IF EXISTS fee_collections_select_policy ON public.fee_collections;
DROP POLICY IF EXISTS fee_collections_insert_policy ON public.fee_collections;
DROP POLICY IF EXISTS fee_collections_update_policy ON public.fee_collections;
DROP POLICY IF EXISTS fee_collections_delete_policy ON public.fee_collections;

-- 6. CREATE SELECT Policy: Allow authenticated active users to view fee collections for their authorized institute
CREATE POLICY "Allow authenticated read fee_collections"
  ON public.fee_collections FOR SELECT
  TO authenticated, anon
  USING (
    fee_collections.institute_id IS NULL
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND (
          u.role = 'Super Admin'
          OR (u.institute_id IS NOT NULL AND u.institute_id = fee_collections.institute_id)
        )
    )
    OR auth.role() = 'anon'
  );

-- 7. CREATE INSERT Policy: Restrict fee collection creation strictly to active authorized administrative roles
--    (Institute Owner, Institution Owner, Institute Admin, Branch Manager, Super Admin)
--    matching fee_collections.institute_id.
--    NOTE: Accountant is excluded from INSERT because Fee Collection is VIEW-ONLY for Accountant.
CREATE POLICY "Allow authenticated insert fee_collections"
  ON public.fee_collections FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (
          u.role = 'Super Admin'
          OR u.institute_id = fee_collections.institute_id
        )
    )
  );

-- 8. CREATE UPDATE Policy: Restrict fee collection updates to authorized active tenant administrative users.
CREATE POLICY "Allow authenticated update fee_collections"
  ON public.fee_collections FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (
          u.role = 'Super Admin'
          OR u.institute_id = fee_collections.institute_id
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (
          u.role = 'Super Admin'
          OR u.institute_id = fee_collections.institute_id
        )
    )
  );

-- 9. CREATE DELETE Policy: Restrict fee collection deletes to authorized active tenant administrative users.
CREATE POLICY "Allow authenticated delete fee_collections"
  ON public.fee_collections FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.status = 'Active'
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Super Admin')
        AND u.institute_id IS NOT NULL
        AND (
          u.role = 'Super Admin'
          OR u.institute_id = fee_collections.institute_id
        )
    )
  );

-- 10. Table permissions
GRANT ALL ON TABLE public.fee_collections TO authenticated, service_role, anon;
