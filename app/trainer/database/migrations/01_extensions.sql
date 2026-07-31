-- =============================================================================
-- Migration : 01_extensions.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Enables only the PostgreSQL extensions required by the finalized
--   application architecture.
--
-- Dependencies:
--   None
--
-- Executed Before:
--   02_enums.sql
-- =============================================================================

BEGIN;

-- =============================================================================
-- Extension: pgcrypto
--
-- Provides:
--   - gen_random_uuid()
--
-- Used By:
--   - UUID primary keys for all application tables except public.users,
--     which references auth.users(id).
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto
    WITH SCHEMA public;

COMMENT ON EXTENSION pgcrypto IS
'Provides cryptographic functions including gen_random_uuid() for UUID primary key generation.';


-- =============================================================================
-- Extension: pg_trgm
--
-- Provides:
--   - Trigram similarity operators
--   - gin_trgm_ops
--
-- Used By:
--   - Full-text style searching
--   - Fast LIKE/ILIKE queries
--   - Search indexes created in 11_indexes.sql
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pg_trgm
    WITH SCHEMA public;

COMMENT ON EXTENSION pg_trgm IS
'Provides trigram indexes and similarity operators for high-performance text search.';

COMMIT;