-- =============================================================================
-- Migration : 14a_identity_rls.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Enables Row Level Security (RLS) for identity-related tables and creates
--   Trainer Portal policies.
--
-- Dependencies:
--   12c_rls_helper_functions.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- ENABLE RLS
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trainer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- USERS
-- ============================================================================

CREATE POLICY users_select_own
ON public.users
FOR SELECT
USING (
    id = auth.uid()
    OR public.is_super_admin()
);

CREATE POLICY users_update_own
ON public.users
FOR UPDATE
USING (
    id = auth.uid()
)
WITH CHECK (
    id = auth.uid()
);

-- ============================================================================
-- TRAINER PROFILES
-- ============================================================================

CREATE POLICY trainer_profiles_select_own
ON public.trainer_profiles
FOR SELECT
USING (
    user_id = auth.uid()
    OR public.is_super_admin()
);

CREATE POLICY trainer_profiles_update_own
ON public.trainer_profiles
FOR UPDATE
USING (
    user_id = auth.uid()
)
WITH CHECK (
    user_id = auth.uid()
);

-- ============================================================================
-- STUDENT PROFILES
-- ============================================================================

-- Future-ready.
-- No Trainer Portal access required at this stage.

-- ============================================================================
-- USER SETTINGS
-- ============================================================================

CREATE POLICY user_settings_select_own
ON public.user_settings
FOR SELECT
USING (
    user_id = auth.uid()
);

CREATE POLICY user_settings_update_own
ON public.user_settings
FOR UPDATE
USING (
    user_id = auth.uid()
)
WITH CHECK (
    user_id = auth.uid()
);

-- ============================================================================
-- USER SESSIONS
-- ============================================================================

CREATE POLICY user_sessions_select_own
ON public.user_sessions
FOR SELECT
USING (
    user_id = auth.uid()
);

CREATE POLICY user_sessions_delete_own
ON public.user_sessions
FOR DELETE
USING (
    user_id = auth.uid()
);

COMMIT;