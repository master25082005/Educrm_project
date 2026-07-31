-- =============================================================================
-- Migration : 12c_rls_helper_functions.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates reusable helper functions used by Row Level Security (RLS)
--   policies throughout the application.
--
-- Dependencies:
--   03_roles.sql
--   05a_users.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- FUNCTION: current_user_role()
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS role_name
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT r.name
    FROM public.users u
    JOIN public.roles r
      ON r.id = u.role_id
    WHERE u.id = auth.uid()
      AND u.deleted_at IS NULL;
$$;

COMMENT ON FUNCTION public.current_user_role()
IS 'Returns the current authenticated user''s application role.';

-- ============================================================================
-- FUNCTION: current_user_institution_id()
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_institution_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT institution_id
    FROM public.users
    WHERE id = auth.uid()
      AND deleted_at IS NULL;
$$;

COMMENT ON FUNCTION public.current_user_institution_id()
IS 'Returns the institution ID of the current authenticated user.';

-- ============================================================================
-- FUNCTION: current_user_department_id()
-- ============================================================================

CREATE OR REPLACE FUNCTION public.current_user_department_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT department_id
    FROM public.users
    WHERE id = auth.uid()
      AND deleted_at IS NULL;
$$;

COMMENT ON FUNCTION public.current_user_department_id()
IS 'Returns the department ID of the current authenticated user.';

-- ============================================================================
-- ROLE HELPERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT public.current_user_role() = 'super_admin';
$$;

COMMENT ON FUNCTION public.is_super_admin()
IS 'Returns TRUE if the current user is a Super Admin.';

CREATE OR REPLACE FUNCTION public.is_institute_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT public.current_user_role() = 'institute_admin';
$$;

COMMENT ON FUNCTION public.is_institute_admin()
IS 'Returns TRUE if the current user is an Institute Admin.';

CREATE OR REPLACE FUNCTION public.is_trainer()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT public.current_user_role() = 'trainer';
$$;

COMMENT ON FUNCTION public.is_trainer()
IS 'Returns TRUE if the current user is a Trainer.';

CREATE OR REPLACE FUNCTION public.is_student()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT public.current_user_role() = 'student';
$$;

COMMENT ON FUNCTION public.is_student()
IS 'Returns TRUE if the current user is a Student.';

COMMIT;