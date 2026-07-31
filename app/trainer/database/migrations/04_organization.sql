-- =============================================================================
-- Migration : 04_organization.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates the organizational entities used throughout the application.
--
-- Dependencies:
--   01_extensions.sql
--   02_enums.sql
--   03_roles.sql
--
-- Executed Before:
--   05_users.sql
-- =============================================================================

BEGIN;

-- =============================================================================
-- TABLE: institutions
-- =============================================================================
-- Represents an educational institution using the LMS.
--
-- Future modules:
-- • Trainers
-- • Students
-- • Departments
-- • Courses
-- • Batches
-- • Reports
-- =============================================================================

CREATE TABLE public.institutions (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(200) NOT NULL,

    code VARCHAR(50),

    email VARCHAR(320),

    phone VARCHAR(20),

    website TEXT,

    address_line_1 VARCHAR(255),

    address_line_2 VARCHAR(255),

    city VARCHAR(100),

    state VARCHAR(100),

    postal_code VARCHAR(20),

    country VARCHAR(100),

    logo_path TEXT,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ
);

-- -----------------------------------------------------------------------------
-- Constraints
-- -----------------------------------------------------------------------------

ALTER TABLE public.institutions
    ADD CONSTRAINT uq_institutions_code
    UNIQUE (code);

-- -----------------------------------------------------------------------------
-- Comments
-- -----------------------------------------------------------------------------

COMMENT ON TABLE public.institutions IS
'Educational institutions using the LMS platform.';

COMMENT ON COLUMN public.institutions.id IS
'Primary key of the institution.';

COMMENT ON COLUMN public.institutions.name IS
'Official name of the institution.';

COMMENT ON COLUMN public.institutions.code IS
'Unique institution code used internally or externally.';

COMMENT ON COLUMN public.institutions.email IS
'Primary contact email of the institution.';

COMMENT ON COLUMN public.institutions.phone IS
'Primary contact phone number.';

COMMENT ON COLUMN public.institutions.website IS
'Official website URL of the institution.';

COMMENT ON COLUMN public.institutions.address_line_1 IS
'Primary address line.';

COMMENT ON COLUMN public.institutions.address_line_2 IS
'Secondary address line.';

COMMENT ON COLUMN public.institutions.city IS
'City where the institution is located.';

COMMENT ON COLUMN public.institutions.state IS
'State or province.';

COMMENT ON COLUMN public.institutions.postal_code IS
'ZIP or postal code.';

COMMENT ON COLUMN public.institutions.country IS
'Country of the institution.';

COMMENT ON COLUMN public.institutions.logo_path IS
'Relative path of the institution logo stored in the Supabase Storage bucket.';

COMMENT ON COLUMN public.institutions.is_active IS
'Indicates whether the institution is currently active.';

COMMENT ON COLUMN public.institutions.created_at IS
'Timestamp when the institution record was created.';

COMMENT ON COLUMN public.institutions.updated_at IS
'Timestamp when the institution record was last updated.';

COMMENT ON COLUMN public.institutions.deleted_at IS
'Soft delete timestamp.';

-- =============================================================================
-- TABLE: departments
-- =============================================================================
-- Represents departments within an institution.
--
-- Examples:
-- • Computer Science
-- • Information Technology
-- • Electronics
-- • Mechanical Engineering
-- =============================================================================

CREATE TABLE public.departments (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    institution_id UUID NOT NULL,

    name VARCHAR(150) NOT NULL,

    code VARCHAR(50),

    description TEXT,

    head_user_id UUID,

    display_order SMALLINT NOT NULL DEFAULT 0,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ
);

-- -----------------------------------------------------------------------------
-- Constraints
-- -----------------------------------------------------------------------------

ALTER TABLE public.departments
    ADD CONSTRAINT fk_departments_institution
    FOREIGN KEY (institution_id)
    REFERENCES public.institutions(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT;

ALTER TABLE public.departments
    ADD CONSTRAINT uq_departments_institution_name
    UNIQUE (institution_id, name);

ALTER TABLE public.departments
    ADD CONSTRAINT uq_departments_institution_code
    UNIQUE (institution_id, code);

ALTER TABLE public.departments
    ADD CONSTRAINT chk_departments_display_order
    CHECK (display_order >= 0);

-- -----------------------------------------------------------------------------
-- Comments
-- -----------------------------------------------------------------------------

COMMENT ON TABLE public.departments IS
'Departments belonging to an educational institution.';

COMMENT ON COLUMN public.departments.id IS
'Primary key of the department.';

COMMENT ON COLUMN public.departments.institution_id IS
'Institution that owns the department.';

COMMENT ON COLUMN public.departments.name IS
'Department name unique within the institution.';

COMMENT ON COLUMN public.departments.code IS
'Department code unique within the institution.';

COMMENT ON COLUMN public.departments.description IS
'Optional description of the department.';

COMMENT ON COLUMN public.departments.head_user_id IS
'Future reference to the department head. Foreign key added in 10_relationships.sql after users table exists.';

COMMENT ON COLUMN public.departments.display_order IS
'Display order used in administrative interfaces.';

COMMENT ON COLUMN public.departments.is_active IS
'Indicates whether the department is currently active.';

COMMENT ON COLUMN public.departments.created_at IS
'Timestamp when the department record was created.';

COMMENT ON COLUMN public.departments.updated_at IS
'Timestamp when the department record was last updated.';

COMMENT ON COLUMN public.departments.deleted_at IS
'Soft delete timestamp.';

COMMIT;