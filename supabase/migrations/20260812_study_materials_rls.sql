-- =============================================================================
-- Migration : 20260811_study_materials_rls_v2.sql
-- Purpose   : Corrected RLS policies for study_materials.
--             Fixes operator error: VARCHAR id vs UUID auth.uid() by casting.
-- =============================================================================

-- Enable RLS (idempotent)
ALTER TABLE "public"."study_materials" ENABLE ROW LEVEL SECURITY;

-- Drop any pre-existing policies to avoid conflicts
DROP POLICY IF EXISTS study_materials_select_own ON public.study_materials;
DROP POLICY IF EXISTS study_materials_insert_own ON public.study_materials;
DROP POLICY IF EXISTS study_materials_update_own ON public.study_materials;
DROP POLICY IF EXISTS study_materials_delete_own ON public.study_materials;

-- ============================================================================
-- SELECT: Trainers can read their own materials
-- ============================================================================
CREATE POLICY study_materials_select_own
ON public.study_materials
FOR SELECT
TO authenticated
USING (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
);

-- ============================================================================
-- INSERT: Trainers can only insert rows where uploaded_by matches their name
-- ============================================================================
CREATE POLICY study_materials_insert_own
ON public.study_materials
FOR INSERT
TO authenticated
WITH CHECK (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
);

-- ============================================================================
-- UPDATE: Trainers can only update their own materials
-- ============================================================================
CREATE POLICY study_materials_update_own
ON public.study_materials
FOR UPDATE
TO authenticated
USING (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
)
WITH CHECK (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
);

-- ============================================================================
-- DELETE: Trainers can only delete their own materials
-- ============================================================================
CREATE POLICY study_materials_delete_own
ON public.study_materials
FOR DELETE
TO authenticated
USING (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
);
