-- =============================================================================
-- Migration : 12a_common_functions.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates reusable infrastructure functions used throughout the database.
--
-- Dependencies:
--   01_extensions.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- FUNCTION: update_updated_at_column()
-- ============================================================================
--
-- Automatically updates the updated_at column before every UPDATE.
--
-- This function is reused by all application tables that contain an
-- updated_at column.
--
-- ============================================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS
$$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.update_updated_at_column()
IS 'Reusable trigger function that automatically updates the updated_at timestamp before each UPDATE.';

COMMIT;