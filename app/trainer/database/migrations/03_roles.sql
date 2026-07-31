-- =============================================================================
-- Migration : 03_roles.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates the master application roles table.
--
-- Dependencies:
--   01_extensions.sql
--   02_enums.sql
--
-- Executed Before:
--   04_organization.sql
-- =============================================================================

BEGIN;

-- =============================================================================
-- Table: roles
-- =============================================================================
-- Stores the master list of application authorization roles.
--
-- Authentication is handled by Supabase Auth.
-- This table defines application-level authorization roles only.
--
-- Example Roles:
--   • Super Administrator
--   • Administrator
--   • Trainer
--   • Student
--
-- Reference Data:
--   Seeded in 17_seed_reference_data.sql
-- =============================================================================

CREATE TABLE public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name role_name NOT NULL,

    display_name VARCHAR(100) NOT NULL,

    description TEXT,

    is_system BOOLEAN NOT NULL DEFAULT TRUE,

    display_order SMALLINT NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- Constraints
-- =============================================================================

ALTER TABLE public.roles
    ADD CONSTRAINT uq_roles_name
    UNIQUE (name);

ALTER TABLE public.roles
    ADD CONSTRAINT uq_roles_display_name
    UNIQUE (display_name);

ALTER TABLE public.roles
    ADD CONSTRAINT chk_roles_display_order
    CHECK (display_order >= 0);

-- =============================================================================
-- Comments
-- =============================================================================

COMMENT ON TABLE public.roles IS
'Master reference table containing all application authorization roles.';

COMMENT ON COLUMN public.roles.id IS
'Primary key of the role.';

COMMENT ON COLUMN public.roles.name IS
'Immutable application role identifier stored using the role_name ENUM.';

COMMENT ON COLUMN public.roles.display_name IS
'Human-readable role name displayed throughout the application.';

COMMENT ON COLUMN public.roles.description IS
'Optional description explaining the business purpose of the role.';

COMMENT ON COLUMN public.roles.is_system IS
'Indicates whether this role is a built-in system role that should not normally be deleted.';

COMMENT ON COLUMN public.roles.display_order IS
'Display order used when listing roles in administrative interfaces.';

COMMENT ON COLUMN public.roles.created_at IS
'Timestamp when the role record was created.';

COMMENT ON COLUMN public.roles.updated_at IS
'Timestamp when the role record was last updated.';

COMMIT;