-- =========================================================================
-- Migration: 20260909_fee_collections_rls_policies.sql
-- Description: Establishes complete Row-Level Security (RLS) policies for 
--              public.fee_collections with role authorization & tenant isolation.
-- =========================================================================

-- 1. Ensure RLS is enabled on public.fee_collections
ALTER TABLE public.fee_collections ENABLE ROW LEVEL SECURITY;

-- 2. Drop any legacy/incomplete policies to prevent conflicts
DROP POLICY IF EXISTS "Allow authenticated read fee_collections" ON public.fee_collections;
DROP POLICY IF EXISTS "Allow authenticated insert fee_collections" ON public.fee_collections;
DROP POLICY IF EXISTS "Allow authenticated update fee_collections" ON public.fee_collections;
DROP POLICY IF EXISTS "Allow authenticated delete fee_collections" ON public.fee_collections;
DROP POLICY IF EXISTS fee_collections_select_policy ON public.fee_collections;
DROP POLICY IF EXISTS fee_collections_insert_policy ON public.fee_collections;
DROP POLICY IF EXISTS fee_collections_update_policy ON public.fee_collections;
DROP POLICY IF EXISTS fee_collections_delete_policy ON public.fee_collections;

-- 3. SELECT Policy:
-- Allow authenticated users to view fee collections belonging to their institute 
-- (or unassigned/legacy records, or Super Admin, or anon access during dev).
CREATE POLICY "Allow authenticated read fee_collections"
  ON public.fee_collections FOR SELECT
  TO authenticated, anon
  USING (
    fee_collections.institute_id IS NULL
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND (
          u.role = 'Super Admin'
          OR (u.institute_id IS NOT NULL AND u.institute_id = fee_collections.institute_id)
          OR EXISTS (
            SELECT 1 FROM public.institutes inst
            WHERE inst.id = fee_collections.institute_id
              AND (
                (inst.email IS NOT NULL AND LOWER(inst.email) = LOWER(u.email))
                OR (inst.contact_person IS NOT NULL AND LOWER(inst.contact_person) = LOWER(u.name))
              )
          )
        )
    )
    OR auth.role() = 'anon'
  );

-- 4. INSERT Policy:
-- Restricts insertion to authenticated users with permitted roles 
-- (Institute Owner, Institution Owner, Institute Admin, Branch Manager, Accountant, Super Admin)
-- and enforces institution/tenant isolation.
CREATE POLICY "Allow authenticated insert fee_collections"
  ON public.fee_collections FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Accountant', 'Super Admin')
        AND (
          fee_collections.institute_id IS NULL
          OR u.role = 'Super Admin'
          OR (u.institute_id IS NOT NULL AND u.institute_id = fee_collections.institute_id)
          OR EXISTS (
            SELECT 1 FROM public.institutes inst
            WHERE inst.id = fee_collections.institute_id
              AND (
                (inst.email IS NOT NULL AND LOWER(inst.email) = LOWER(u.email))
                OR (inst.contact_person IS NOT NULL AND LOWER(inst.contact_person) = LOWER(u.name))
              )
          )
        )
    )
  );

-- 5. UPDATE Policy:
-- Restricts updates to authenticated authorized role users within tenant scope.
CREATE POLICY "Allow authenticated update fee_collections"
  ON public.fee_collections FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Accountant', 'Super Admin')
        AND (
          fee_collections.institute_id IS NULL
          OR u.role = 'Super Admin'
          OR (u.institute_id IS NOT NULL AND u.institute_id = fee_collections.institute_id)
          OR EXISTS (
            SELECT 1 FROM public.institutes inst
            WHERE inst.id = fee_collections.institute_id
              AND (
                (inst.email IS NOT NULL AND LOWER(inst.email) = LOWER(u.email))
                OR (inst.contact_person IS NOT NULL AND LOWER(inst.contact_person) = LOWER(u.name))
              )
          )
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Accountant', 'Super Admin')
        AND (
          fee_collections.institute_id IS NULL
          OR u.role = 'Super Admin'
          OR (u.institute_id IS NOT NULL AND u.institute_id = fee_collections.institute_id)
          OR EXISTS (
            SELECT 1 FROM public.institutes inst
            WHERE inst.id = fee_collections.institute_id
              AND (
                (inst.email IS NOT NULL AND LOWER(inst.email) = LOWER(u.email))
                OR (inst.contact_person IS NOT NULL AND LOWER(inst.contact_person) = LOWER(u.name))
              )
          )
        )
    )
  );

-- 6. DELETE Policy:
-- Restricts deletes to authenticated authorized role users within tenant scope.
CREATE POLICY "Allow authenticated delete fee_collections"
  ON public.fee_collections FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()::text
        AND u.role IN ('Institute Owner', 'Institution Owner', 'Institute Admin', 'Branch Manager', 'Accountant', 'Super Admin')
        AND (
          fee_collections.institute_id IS NULL
          OR u.role = 'Super Admin'
          OR (u.institute_id IS NOT NULL AND u.institute_id = fee_collections.institute_id)
          OR EXISTS (
            SELECT 1 FROM public.institutes inst
            WHERE inst.id = fee_collections.institute_id
              AND (
                (inst.email IS NOT NULL AND LOWER(inst.email) = LOWER(u.email))
                OR (inst.contact_person IS NOT NULL AND LOWER(inst.contact_person) = LOWER(u.name))
              )
          )
        )
    )
  );

-- 7. Grant proper table permissions to authenticated, anon, and service_role
GRANT ALL ON TABLE public.fee_collections TO authenticated, service_role, anon;
