-- =============================================================================
-- Migration : 06a_courses.sql
-- Project   : Educational CRM / Learning Management System (LMS)
-- Database  : PostgreSQL 16+
-- Platform  : Supabase
--
-- Purpose:
--   Creates the courses table.
--
-- Dependencies:
--   01_extensions.sql
--   02_enums.sql
--   04_organization.sql
-- =============================================================================

BEGIN;

-- ============================================================================
-- TABLE: courses
-- ============================================================================
--
-- Represents academic courses offered by an institution.
--
-- Relationship:
--
-- institutions (1)
--        │
--        ▼
-- courses (N)
--
-- ============================================================================

CREATE TABLE public.courses (

    --------------------------------------------------------------------------
    -- Identity
    --------------------------------------------------------------------------

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    institution_id UUID NOT NULL,

    --------------------------------------------------------------------------
    -- Course Information
    --------------------------------------------------------------------------

    name VARCHAR(200) NOT NULL,

    code VARCHAR(50) NOT NULL,

    description TEXT,

    duration_hours INTEGER,

    --------------------------------------------------------------------------
    -- Status
    --------------------------------------------------------------------------

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    --------------------------------------------------------------------------
    -- Audit
    --------------------------------------------------------------------------

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    deleted_at TIMESTAMPTZ,

    --------------------------------------------------------------------------
    -- Constraints
    --------------------------------------------------------------------------

    CONSTRAINT chk_courses_duration
        CHECK (
            duration_hours IS NULL
            OR duration_hours > 0
        ),

    --------------------------------------------------------------------------
    -- Foreign Keys
    --------------------------------------------------------------------------

    CONSTRAINT fk_courses_institution
        FOREIGN KEY (institution_id)
        REFERENCES public.institutions(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT

);

-- ============================================================================
-- COMMENTS
-- ============================================================================

COMMENT ON TABLE public.courses IS
'Academic courses offered by an institution.';

COMMENT ON COLUMN public.courses.id IS
'Primary key for the course.';

COMMENT ON COLUMN public.courses.institution_id IS
'Institution offering the course.';

COMMENT ON COLUMN public.courses.name IS
'Official course name.';

COMMENT ON COLUMN public.courses.code IS
'Institution-specific course code.';

COMMENT ON COLUMN public.courses.description IS
'Detailed description of the course.';

COMMENT ON COLUMN public.courses.duration_hours IS
'Estimated duration of the course in hours.';

COMMENT ON COLUMN public.courses.is_active IS
'Indicates whether the course is currently available for enrollment.';

COMMENT ON COLUMN public.courses.created_at IS
'Timestamp when the course was created.';

COMMENT ON COLUMN public.courses.updated_at IS
'Timestamp when the course was last updated.';

COMMENT ON COLUMN public.courses.deleted_at IS
'Soft delete timestamp.';

COMMIT;